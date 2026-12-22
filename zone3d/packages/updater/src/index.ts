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
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetcher(url, { headers, signal: controller.signal });
    if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);
    return await response.json() as T;
  } finally {
    clearTimeout(timer);
  }
}

function newerVersion(candidate: string, current: string): boolean {
  const clean = (value: string) => value.replace(/^v/, "").split(/[+-]/)[0]
    .split(".").map((part) => Number.parseInt(part, 10) || 0);
  const a = clean(candidate);
  const b = clean(current);
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    if ((a[index] ?? 0) !== (b[index] ?? 0)) return (a[index] ?? 0) > (b[index] ?? 0);
  }
  return false;
}

async function releaseChecksum(release: ReleaseInfo, fetcher: typeof fetch, timeoutMs: number) {
  const asset = release.assets.find((item) => /\.(zip|msi|exe)$/i.test(item.name));
  const checksumAsset = release.assets.find((item) => /sha256|checksums?/i.test(item.name));
  if (!asset || !checksumAsset) return { asset };
  const response = await fetcher(checksumAsset.browser_download_url, {
    headers, signal: AbortSignal.timeout(timeoutMs)
  });
  if (!response.ok) throw new Error(`Checksum HTTP ${response.status}`);
  const contents = await response.text();
  const line = contents.split(/\r?\n/).find((entry) => entry.toLowerCase().includes(asset.name.toLowerCase()));
  const candidate = line?.trim().split(/\s+/)[0];
  return { asset, sha256: candidate && /^[a-f0-9]{64}$/i.test(candidate) ? candidate : undefined };
}

/** Prefer a newer semantic release; otherwise compare the release branch with the installed commit. */
export async function checkForUpdate(options: UpdateCheckOptions): Promise<UpdateInfo | null> {
  const fetcher = options.fetcher ?? fetch;
  const base = options.apiBase ?? "https://api.github.com";
  const timeout = options.timeoutMs ?? 5000;
  const repository = `/repos/${options.owner}/${options.repo}`;

  try {
    let release: ReleaseInfo | undefined;
    try {
      release = await requestJson<ReleaseInfo>(base + repository + "/releases/latest", fetcher, timeout);
    } catch {
      // A repository without Releases can still use its configured release branch.
    }

    if (release && newerVersion(release.tag_name, options.currentVersion)) {
      const checksum = await releaseChecksum(release, fetcher, timeout);
      return {
        currentVersion: options.currentVersion,
        latestVersion: release.tag_name,
        currentCommit: options.currentCommit,
        releaseNotes: release.body ?? "Không có ghi chú phát hành.",
        detailsUrl: release.html_url,
        ...checksum
      };
    }

    if (!options.currentCommit) return null;
    const branch = await requestJson<{ sha: string }>(
      base + repository + "/commits/" + encodeURIComponent(options.branch), fetcher, timeout
    );
    if (branch.sha === options.currentCommit) return null;

    const comparison = await requestJson<{ ahead_by: number; behind_by: number; status: string }>(
      base + repository + "/compare/" + options.currentCommit + "..." + branch.sha,
      fetcher,
      timeout
    );
    if (comparison.ahead_by <= 0) return null;

    return {
      currentVersion: options.currentVersion,
      latestVersion: "commit-" + branch.sha.slice(0, 7),
      currentCommit: options.currentCommit,
      latestCommit: branch.sha,
      releaseNotes: `Nhánh phát hành có ${comparison.ahead_by} commit mới hơn bản đang chạy. Chưa có bộ cài Release để tự động cài đặt.`,
      detailsUrl: "https://github.com/" + options.owner + "/" + options.repo + "/commits/" + options.branch
    };
  } catch {
    return null;
  }
}

export async function downloadVerifiedUpdate(info: UpdateInfo, destination: string, fetcher: typeof fetch = fetch): Promise<string> {
  if (!info.asset || !info.sha256 || !/^[a-f0-9]{64}$/i.test(info.sha256)) {
    throw new Error("Bản phát hành thiếu tệp cài đặt hoặc SHA-256 hợp lệ.");
  }
  const response = await fetcher(info.asset.browser_download_url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`Không tải được bản cập nhật: HTTP ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.byteLength !== info.asset.size) throw new Error("Dung lượng tệp tải về không khớp.");
  const digest = createHash("sha256").update(bytes).digest("hex");
  if (digest.toLowerCase() !== info.sha256.toLowerCase()) throw new Error("Kiểm tra SHA-256 thất bại; đã từ chối cài đặt.");
  await mkdir(dirname(destination), { recursive: true });
  const temporary = join(dirname(destination), `.${Date.now()}-${info.asset.name}.part`);
  try {
    await writeFile(temporary, bytes, { flag: "wx" });
    await rename(temporary, destination);
  } catch (error) {
    await rm(temporary, { force: true });
    throw error;
  }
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
