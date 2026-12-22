import { describe, expect, it, vi } from "vitest";
import { checkForUpdate, shouldCheck, applyUpdate, type UpdateInfo } from "../src/index.js";

describe("Zone3D updater", () => {
  it("detects a newer release version", async () => {
    const fetcher = vi.fn().mockResolvedValue({ok:true,json:async()=>({tag_name:"v1.2.0",html_url:"https://github.com/audiothuyetminh2026-source/read/releases/tag/v1.2.0",body:"Sửa lỗi",assets:[]})});
    const result = await checkForUpdate({owner:"audiothuyetminh2026-source",repo:"read",branch:"release",currentVersion:"1.1.0",fetcher});
    expect(result?.latestVersion).toBe("v1.2.0");
    expect(result?.releaseNotes).toBe("Sửa lỗi");
  });
  it("finds a Windows installer and its matching SHA-256 checksum", async () => {
    const digest = "a".repeat(64);
    const release = {tag_name:"v1.2.0",html_url:"https://github.com/audiothuyetminh2026-source/read/releases/tag/v1.2.0",body:"Windows update",assets:[{name:"Zone3D-Setup.exe",browser_download_url:"https://example.test/setup.exe",size:123},{name:"SHA256SUMS.txt",browser_download_url:"https://example.test/SHA256SUMS.txt",size:90}]};
    const fetcher = vi.fn().mockImplementation(async (url:string) => url.endsWith("/releases/latest") ? {ok:true,json:async()=>release} : {ok:true,text:async()=>`${digest} *Zone3D-Setup.exe\n`});
    const result = await checkForUpdate({owner:"audiothuyetminh2026-source",repo:"read",branch:"release",currentVersion:"1.1.0",fetcher:fetcher as unknown as typeof fetch});
    expect(result?.asset?.name).toBe("Zone3D-Setup.exe");
    expect(result?.sha256).toBe(digest);
  });
  it("silently returns null on network failure", async () => {
    const result = await checkForUpdate({owner:"audiothuyetminh2026-source",repo:"read",branch:"release",currentVersion:"1.0.0",fetcher:vi.fn().mockRejectedValue(new Error("offline")) as unknown as typeof fetch});
    expect(result).toBeNull();
  });
  it("honours automatic-check preference and interval", () => {
    expect(shouldCheck(100, 100 + 1000, {automatic:false,checkIntervalMs:100})).toBe(false);
    expect(shouldCheck(100, 100 + 99, {automatic:true,checkIntervalMs:100})).toBe(false);
    expect(shouldCheck(100, 100 + 100, {automatic:true,checkIntervalMs:100})).toBe(true);
  });
  it("saves an open drawing before invoking installer", async () => {
    const calls:string[]=[];
    const host={hasUnsavedDrawing:()=>true,confirmSaveBeforeUpdate:async()=>true,saveAll:async()=>{calls.push("save")},installAndRestart:async()=>{calls.push("install")}};
    const info={} as UpdateInfo;
    await applyUpdate(info,"setup.exe",host);
    expect(calls).toEqual(["save","install"]);
  });
});