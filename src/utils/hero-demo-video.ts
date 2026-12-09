export async function toggleDemoSound(video: Pick<HTMLVideoElement, "muted" | "currentTime" | "play">) {
  if (!video.muted) {
    video.muted = true;
    return;
  }

  video.currentTime = 0;
  video.muted = false;
  try {
    await video.play();
  } catch (error) {
    video.muted = true;
    throw error;
  }
}
