import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { toggleDemoSound } from "../utils/demo-video";

const root = resolve(import.meta.dirname, "../..");

describe("Feather Wand demo video", () => {
  it("keeps sound off when unmuting fails", async () => {
    const error = new Error("Playback blocked");
    const video = { muted: true, currentTime: 5, play: vi.fn().mockRejectedValue(error) };
    await expect(toggleDemoSound(video)).rejects.toBe(error);
    expect(video.muted).toBe(true);
  });

  it("unmutes and optionally restarts from 0", async () => {
    const video = { muted: true, currentTime: 18, play: vi.fn().mockResolvedValue(undefined) };
    await toggleDemoSound(video, { restartOnUnmute: true });
    expect(video.muted).toBe(false);
    expect(video.currentTime).toBe(0);
    expect(video.play).toHaveBeenCalledOnce();
  });

  it("mutes without restarting or calling play", async () => {
    const video = { muted: false, currentTime: 42, play: vi.fn() };
    await toggleDemoSound(video, { restartOnUnmute: true });
    expect(video.muted).toBe(true);
    expect(video.currentTime).toBe(42);
    expect(video.play).not.toHaveBeenCalled();
  });

  it("ships the MP4 video and WebP poster and renders muted by default", () => {
    const mp4 = resolve(root, "public/videos/fw4-demo.mp4");
    const poster = resolve(root, "public/videos/fw4-demo-poster.webp");
    expect(existsSync(mp4)).toBe(true);
    expect(statSync(mp4).size).toBeGreaterThan(100_000);
    expect(existsSync(poster)).toBe(true);
    expect(statSync(poster).size).toBeGreaterThan(1_000);

    const component = readFileSync(resolve(root, "src/components/FeatherWandDemoVideo.astro"), "utf-8");
    expect(component).toMatch(/<video[\s\S]*?\bmuted\b/);
    expect(component).toContain('aria-pressed="false"');
    expect(component).toContain("Sound off");
  });
});
