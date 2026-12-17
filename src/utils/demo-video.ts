export async function toggleDemoSound(
  video: Pick<HTMLVideoElement, "muted" | "currentTime" | "play">,
  options: { restartOnUnmute?: boolean } = {},
) {
  if (!video.muted) {
    video.muted = true;
    return;
  }

  if (options.restartOnUnmute) {
    video.currentTime = 0;
  }
  video.muted = false;
  try {
    await video.play();
  } catch (error) {
    video.muted = true;
    throw error;
  }
}
