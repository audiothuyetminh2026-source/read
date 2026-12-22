import { describe, expect, it, vi } from "vitest";
import { checkForUpdate, shouldCheck, applyUpdate, type UpdateInfo } from "../src/index.js";

describe("Zone3D updater", () => {
  it("detects a newer release version", async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        tag_name: "v1.2.0",
        html_url: "https://github.com/audiothuyetminh2026-source/read/releases/tag/v1.2.0",
        body: "Sửa lỗi", assets: []
      })
    });
    const result = await checkForUpdate({
      owner: "audiothuyetminh2026-source", repo: "read", branch: "main",
      currentVersion: "1.1.0", fetcher
    });
    expect(result?.latestVersion).toBe("v1.2.0");
    expect(result?.releaseNotes).toBe("Sửa lỗi");
  });

  it("finds a Windows installer and its matching SHA-256 checksum", async () => {
    const digest = "a".repeat(64);
    const release = {
      tag_name: "v1.2.0",
      html_url: "https://github.com/audiothuyetminh2026-source/read/releases/tag/v1.2.0",
      body: "Windows update",
      assets: [
        { name: "Zone3D-Setup.exe", browser_download_url: "https://example.test/setup.exe", size: 123 },
        { name: "SHA256SUMS.txt", browser_download_url: "https://example.test/SHA256SUMS.txt", size: 90 }
      ]
    };
    const fetcher = vi.fn().mockImplementation(async (url: string) =>
      url.endsWith("/releases/latest")
        ? { ok: true, json: async () => release }
        : { ok: true, text: async () => digest + " *Zone3D-Setup.exe\n" }
    );
    const result = await checkForUpdate({
      owner: "audiothuyetminh2026-source", repo: "read", branch: "main",
      currentVersion: "1.1.0", fetcher: fetcher as unknown as typeof fetch
    });
    expect(result?.asset?.name).toBe("Zone3D-Setup.exe");
    expect(result?.sha256).toBe(digest);
  });

  it("detects commits ahead on the configured release branch", async () => {
    const branchSha = "b".repeat(40);
    const fetcher = vi.fn().mockImplementation(async (url: string) => {
      if (url.endsWith("/releases/latest")) return { ok: false, status: 404 };
      if (url.includes("/commits/main")) return { ok: true, json: async () => ({ sha: branchSha }) };
      return { ok: true, json: async () => ({ ahead_by: 2, behind_by: 0, status: "ahead" }) };
    });
    const result = await checkForUpdate({
      owner: "owner", repo: "repo", branch: "main", currentVersion: "1.0.0",
      currentCommit: "a".repeat(40), fetcher: fetcher as unknown as typeof fetch
    });
    expect(result?.latestCommit).toBe(branchSha);
    expect(result?.latestVersion).toBe("commit-bbbbbbb");
  });

  it("does not offer a downgrade when the installed build is ahead of the branch", async () => {
    const branchSha = "b".repeat(40);
    const fetcher = vi.fn().mockImplementation(async (url: string) => {
      if (url.endsWith("/releases/latest")) return { ok: false, status: 404 };
      if (url.includes("/commits/main")) return { ok: true, json: async () => ({ sha: branchSha }) };
      return { ok: true, json: async () => ({ ahead_by: 0, behind_by: 3, status: "behind" }) };
    });
    const result = await checkForUpdate({
      owner: "owner", repo: "repo", branch: "main", currentVersion: "1.0.0",
      currentCommit: "a".repeat(40), fetcher: fetcher as unknown as typeof fetch
    });
    expect(result).toBeNull();
  });

  it("silently returns null on network failure", async () => {
    const result = await checkForUpdate({
      owner: "audiothuyetminh2026-source", repo: "read", branch: "main",
      currentVersion: "1.0.0",
      fetcher: vi.fn().mockRejectedValue(new Error("offline")) as unknown as typeof fetch
    });
    expect(result).toBeNull();
  });

  it("honours automatic-check preference and interval", () => {
    expect(shouldCheck(100, 1100, { automatic: false, checkIntervalMs: 100 })).toBe(false);
    expect(shouldCheck(100, 199, { automatic: true, checkIntervalMs: 100 })).toBe(false);
    expect(shouldCheck(100, 200, { automatic: true, checkIntervalMs: 100 })).toBe(true);
  });

  it("saves an open drawing before invoking installer", async () => {
    const calls: string[] = [];
    const host = {
      hasUnsavedDrawing: () => true,
      confirmSaveBeforeUpdate: async () => true,
      saveAll: async () => { calls.push("save"); },
      installAndRestart: async () => { calls.push("install"); }
    };
    await applyUpdate({} as UpdateInfo, "setup.exe", host);
    expect(calls).toEqual(["save", "install"]);
  });
});
