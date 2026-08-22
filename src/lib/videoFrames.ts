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
 *
 * Runs against a local blob copy, not the live URL: on localhost the whole
 * clip is already warm in cache, so seeking during extraction looks free —
 * but on a real connection (e.g. the deployed site), every seek that isn't
 * already buffered pays a fresh network round-trip to fetch that byte
 * range, and 70+ sequential round-trips is exactly the kind of thing that
 * looks like "it's just not loading". Downloading the clip once up front
 * turns every later seek into a local, no-network operation.
 */

interface VideoFrames {
  frames: ImageBitmap[];
  width: number;
  height: number;
  duration: number;
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string) {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timed out`)), ms)
    ),
  ]);
}

export async function extractVideoFrames(
  url: string,
  {
    fps = 15,
    maxFrames = 72,
    onFrame,
  }: {
    fps?: number;
    maxFrames?: number;
    /** Called after each frame is decoded, with (framesDone, framesTotal). */
    onFrame?: (done: number, total: number) => void;
  } = {}
): Promise<VideoFrames> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to fetch ${url}: ${response.status}`);
  const blob = await response.blob();
  const blobUrl = URL.createObjectURL(blob);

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

  try {
    video.src = blobUrl;

    await withTimeout(
      new Promise<void>((resolve, reject) => {
        video.addEventListener("loadedmetadata", () => resolve(), {
          once: true,
        });
        video.addEventListener("error", () => reject(video.error), {
          once: true,
        });
      }),
      15000,
      "loadedmetadata"
    );

    const width = video.videoWidth;
    const height = video.videoHeight;
    const duration = video.duration;
    const frameCount = Math.max(
      2,
      Math.min(maxFrames, Math.round(duration * fps))
    );

    const seekTo = (time: number) =>
      withTimeout(
        new Promise<void>((resolve) => {
          const onSeeked = () => {
            video.removeEventListener("seeked", onSeeked);
            resolve();
          };
          video.addEventListener("seeked", onSeeked);
          video.currentTime = time;
        }),
        5000,
        "seek"
      );

    const frames: ImageBitmap[] = [];
    for (let i = 0; i < frameCount; i++) {
      const t = (i / (frameCount - 1)) * duration;
      await seekTo(Math.min(t, duration - 0.01));
      try {
        frames.push(await createImageBitmap(video));
      } catch {
        // skip an unreadable frame rather than aborting the whole capture
      }
      onFrame?.(i + 1, frameCount);
    }

    return { frames, width, height, duration };
  } finally {
    video.removeAttribute("src");
    video.load();
    video.remove();
    URL.revokeObjectURL(blobUrl);
  }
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
