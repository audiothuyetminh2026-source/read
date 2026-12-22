import { createHash } from "node:crypto";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

export interface UpdateSettings { automatic: boolean; checkIntervalMs: number }
export interface ReleaseAsset { name: string; browser_download_url: string; size: number }
export interface ReleaseInfo { tag_name: string; name?: string; body?: string; html_url: string; target_commitish?: string; assets: ReleaseAsset[]; published_at?: string }
export interface UpdateInfo { currentVersion: string; latestVersion: string; currentCommit?: string; latestCommit?: string; releaseNotes: string; detailsUrl: string; asset?: ReleaseAsset; sha256?: string }
export interface UpdateCheckOptions { owner: string; repo: string; branch: string; currentVersion: string; currentCommit?: string; apiBase?: string; fetcher?: typeof fetch; timeoutMs?: number }
const headers = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "Zone3D-Updater" };
async function requestJson<T>(url: string, fetcher: typeof fetch, timeoutMs: number): Promise<T> {
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), timeoutMs);
  try { const response = await fetcher(url, { headers, signal: controller.signal }); if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`); return await response.json() as T; }
  finally { clearTimeout(timer); }
}
function newerVersion(a: string, b: string): boolean {
  const clean = (v: string) => v.replace(/^v/, "").split(/[+-]/)[0].split(".").map(x => Number.parseInt(x, 10) || 0);
  const x = clean(a), y = clean(b);
  for (let i=0;i<Math.max(x.length,y.length);i++) { if ((x[i]??0) !== (y[i]??0)) return (x[i]??0) > (y[i]??0); }
  return false;
}
export async function checkForUpdate(options: UpdateCheckOptions): Promise<UpdateInfo | null> {
  const fetcher = options.fetcher ?? fetch, base = options.apiBase ?? "https://api.github.com", timeout = options.timeoutMs ?? 5000;
  let release: ReleaseInfo | undefined;
  try { release = await requestJson<ReleaseInfo>(base + "/repos/" + options.owner + "/" + options.repo + "/releases/latest", fetcher, timeout); } catch { /* Fall back to the configured release branch. */ }
  try {
    let latestVersion = release?.tag_name;
    let latestCommit: string | undefined;
    const versionIsNewer = latestVersion ? newerVersion(latestVersion, options.currentVersion) : false;
    if (!versionIsNewer) {
      const branch = await requestJson<{sha:string}>(base + "/repos/" + options.owner + "/" + options.repo + "/commits/" + encodeURIComponent(options.branch), fetcher, timeout);
      latestCommit = branch.sha;
      if (!options.currentCommit || latestCommit === options.currentCommit) return null;
      latestVersion = latestVersion ?? "commit-" + latestCommit.slice(0,7);
    }
    if (versionIsNewer && release) {
      const asset = release.assets.find(a => /\.(zip|msi|exe)$/i.test(a.name));
      const checksumAsset = release.assets.find(a => /sha256|checksums?/i.test(a.name));
      let sha256: string | undefined;
      if (checksumAsset) {
        const response = await fetcher(checksumAsset.browser_download_url, {headers,signal:AbortSignal.timeout(timeout)});
        if (!response.ok) throw new Error("Checksum HTTP " + response.status);
        const checksumText = await response.text();
        const line = checksumText.split(/\r?\n/).find(l => asset && l.toLowerCase().includes(asset.name.toLowerCase()));
        const candidate = line?.trim().split(/\s+/)[0];
        if (candidate && /^[a-f0-9]{64}$/i.test(candidate)) sha256 = candidate;
      }
      return { currentVersion: options.currentVersion, latestVersion: release.tag_name, currentCommit: options.currentCommit, latestCommit, releaseNotes: release.body ?? "Không có ghi chú phát hành.", detailsUrl: release.html_url, asset, sha256 };
    }
    return { currentVersion: options.currentVersion, latestVersion: latestVersion!, currentCommit: options.currentCommit, latestCommit, releaseNotes: "Có commit mới trên nhánh phát hành. Xem chi tiết trên GitHub trước khi nâng cấp.", detailsUrl: "https://github.com/" + options.owner + "/" + options.repo + "/commits/" + options.branch };
  } catch { return null; }
}
export async function downloadVerifiedUpdate(info: UpdateInfo, destination: string, fetcher: typeof fetch = fetch): Promise<string> {
  if (!info.asset || !info.sha256 || !/^[a-f0-9]{64}$/i.test(info.sha256)) throw new Error("Bản phát hành thiếu tệp cài đặt hoặc SHA-256 hợp lệ.");
  const response = await fetcher(info.asset.browser_download_url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`Không tải được bản cập nhật: HTTP ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.byteLength !== info.asset.size) throw new Error("Dung lượng tệp tải về không khớp.");
  const digest = createHash("sha256").update(bytes).digest("hex");
  if (digest.toLowerCase() !== info.sha256.toLowerCase()) throw new Error("Kiểm tra SHA-256 thất bại; đã từ chối cài đặt.");
  await mkdir(dirname(destination), {recursive:true});
  const temporary = join(dirname(destination), `.${Date.now()}-${info.asset.name}.part`);
  try { await writeFile(temporary, bytes, {flag:"wx"}); await rename(temporary, destination); }
  catch (error) { await rm(temporary,{force:true}); throw error; }
  return destination;
}
export interface UpdateHost {
  hasUnsavedDrawing(): boolean;
  confirmSaveBeforeUpdate(): Promise<boolean>;
  saveAll(): Promise<void>;
  installAndRestart(verifiedInstallerPath: string): Promise<void>;
}
export async function applyUpdate(info: UpdateInfo, installerPath: string, host: UpdateHost): Promise<void> {
  if (host.hasUnsavedDrawing()) {
    const approved = await host.confirmSaveBeforeUpdate();
    if (!approved) return;
    await host.saveAll();
  }
  await host.installAndRestart(installerPath);
}
export const DEFAULT_UPDATE_SETTINGS: UpdateSettings = { automatic: true, checkIntervalMs: 6 * 60 * 60 * 1000 };
export function shouldCheck(lastCheckAt: number, now = Date.now(), settings = DEFAULT_UPDATE_SETTINGS): boolean {
  return settings.automatic && now - lastCheckAt >= settings.checkIntervalMs;
}
