import { describe, expect, it, vi } from "vitest";
import { toggleDemoSound } from "../utils/hero-demo-video";

describe("hero demo sound", () => {
  it("restarts from the beginning with sound when unmuting", async () => {
    const video = { muted: true, currentTime: 23, play: vi.fn().mockResolvedValue(undefined) };
    await toggleDemoSound(video);
    expect(video.currentTime).toBe(0);
    expect(video.muted).toBe(false);
    expect(video.play).toHaveBeenCalledOnce();
  });

  it("mutes without restarting or resuming", async () => {
    const video = { muted: false, currentTime: 12, play: vi.fn() };
    await toggleDemoSound(video);
    expect(video.muted).toBe(true);
    expect(video.currentTime).toBe(12);
    expect(video.play).not.toHaveBeenCalled();
  });

  it("stays muted when the browser declines playback", async () => {
    const error = new Error("Playback blocked");
    const video = { muted: true, currentTime: 0, play: vi.fn().mockRejectedValue(error) };
    await expect(toggleDemoSound(video)).rejects.toBe(error);
    expect(video.muted).toBe(true);
  });
});
