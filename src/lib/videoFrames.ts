/**
 * Pre-decodes a video into a sequence of ImageBitmap frames by seeking to
 * evenly spaced timestamps and grabbing a bitmap at each one.
 *
 * This exists because scrubbing a <video> element live by setting
 * `currentTime` is only fast right next to a keyframe — clips with a
 * single keyframe at the very start (common for short AI-generated/CDN
 * clips) force a full forward-decode on every seek, so latency grows the
 * further into the clip you go. Decoding the whole clip into images once,
 * up front, turns scrubbing afterward into plain array indexing + a
 * canvas draw: no seek cost, no keyframe dependency, so it can never fall
 * behind the mouse.
 *
 * Deliberately seek-based rather than play-through capture: Chrome
 * suspends `.play()` on muted, video-only elements it judges to be
 * "background media" (to save power) regardless of size or position, even
 * when actually attached to the page — and that suspension silently kills
 * a play-through capture loop. Seeking triggers no such restriction.
 */

interface VideoFrames {
  frames: ImageBitmap[];
  width: number;
  height: number;
  duration: number;
}

export async function extractVideoFrames(
  url: string,
  { fps = 15, maxFrames = 72 }: { fps?: number; maxFrames?: number } = {}
): Promise<VideoFrames> {
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";

  // createImageBitmap refuses a fully detached <video>, so it has to be in
  // the document — tucked off-screen is enough, no need to be visible.
  video.style.position = "fixed";
  video.style.left = "-9999px";
  video.style.top = "0";
  video.style.width = "2px";
  video.style.height = "2px";
  document.body.appendChild(video);

  video.src = url;

  await new Promise<void>((resolve, reject) => {
    video.addEventListener("loadedmetadata", () => resolve(), { once: true });
    video.addEventListener("error", () => reject(video.error), {
      once: true,
    });
  });

  const width = video.videoWidth;
  const height = video.videoHeight;
  const duration = video.duration;
  const frameCount = Math.max(
    2,
    Math.min(maxFrames, Math.round(duration * fps))
  );

  const seekTo = (time: number) =>
    new Promise<void>((resolve) => {
      const onSeeked = () => {
        video.removeEventListener("seeked", onSeeked);
        resolve();
      };
      video.addEventListener("seeked", onSeeked);
      video.currentTime = time;
    });

  const frames: ImageBitmap[] = [];
  for (let i = 0; i < frameCount; i++) {
    const t = (i / (frameCount - 1)) * duration;
    await seekTo(Math.min(t, duration - 0.01));
    try {
      frames.push(await createImageBitmap(video));
    } catch {
      // skip an unreadable frame rather than aborting the whole capture
    }
  }

  video.removeAttribute("src");
  video.load();
  video.remove();

  return { frames, width, height, duration };
}

/** Draws `bitmap` into `ctx` scaled/cropped like CSS `object-fit: cover`. */
export function drawCover(
  ctx: CanvasRenderingContext2D,
  bitmap: ImageBitmap,
  canvasWidth: number,
  canvasHeight: number
) {
  const scale = Math.max(
    canvasWidth / bitmap.width,
    canvasHeight / bitmap.height
  );
  const drawWidth = bitmap.width * scale;
  const drawHeight = bitmap.height * scale;
  const dx = (canvasWidth - drawWidth) / 2;
  const dy = (canvasHeight - drawHeight) / 2;
  ctx.drawImage(bitmap, dx, dy, drawWidth, drawHeight);
}
