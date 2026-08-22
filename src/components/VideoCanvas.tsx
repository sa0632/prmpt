import { forwardRef, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { LEFT_VIDEO_URL, RIGHT_VIDEO_URL } from "../lib/assets";
import { extractVideoFrames, drawCover } from "../lib/videoFrames";
import { useMediaQuery } from "../hooks/useMediaQuery";

interface FrameSet {
  frames: ImageBitmap[];
}

interface VideoCanvasProps {
  /** Fires once, the moment the hero is ready to be shown. */
  onReady?: () => void;
  /** Fires with 0-100 as the hero's assets load. */
  onProgress?: (percent: number) => void;
}

const VideoCanvas = forwardRef<HTMLDivElement, VideoCanvasProps>(function VideoCanvas(
  { onReady, onProgress },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const leftVideoRef = useRef<HTMLVideoElement>(null);
  const rightVideoRef = useRef<HTMLVideoElement>(null);
  const activeSideRef = useRef<"left" | "right">("right");

  const [frameSets, setFrameSets] = useState<{
    left: FrameSet;
    right: FrameSet;
  } | null>(null);
  const [videosLoaded, setVideosLoaded] = useState(0);
  // If pre-decoding fails or takes too long (flaky connection, unusual
  // browser restriction, etc.), fall back to plain streamed autoplay
  // rather than leaving the hero blank forever.
  const [extractionFailed, setExtractionFailed] = useState(false);

  const isTouch = useMediaQuery("(pointer: coarse)");
  const prefersReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)"
  );
  const useSimpleVideo = isTouch || extractionFailed;

  // Latest onProgress in a ref so the extraction effect below can read it
  // without restarting the (expensive, one-time) decode whenever the parent
  // re-renders and passes a new function identity.
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  // --- Desktop: pre-decode both clips into image sequences. ---
  //
  // Scrubbing a <video> by setting currentTime is only fast right next to
  // a keyframe. These source clips carry essentially one keyframe at the
  // very start, so a live seek forces a full forward-decode every time and
  // gets slower the further into the clip you go — that's what made the
  // pointer scrub feel sluggish no matter how the seeking was throttled or
  // eased. Decoding the whole clip into images once, up front, turns
  // scrubbing into plain array indexing + a canvas draw: no seek cost, no
  // keyframe dependency, so it can never fall behind the mouse.
  useEffect(() => {
    if (isTouch) return;
    let cancelled = false;

    // Decode progress across both clips, combined into one 0-100 figure.
    const decodeProgress = { left: 0, right: 0 };
    const reportProgress = (side: "left" | "right", done: number, total: number) => {
      decodeProgress[side] = total > 0 ? done / total : 0;
      const combined = (decodeProgress.left + decodeProgress.right) / 2;
      onProgressRef.current?.(Math.round(combined * 100));
    };

    Promise.all([
      extractVideoFrames(LEFT_VIDEO_URL, {
        onFrame: (done, total) => reportProgress("left", done, total),
      }),
      extractVideoFrames(RIGHT_VIDEO_URL, {
        onFrame: (done, total) => reportProgress("right", done, total),
      }),
    ])
      .then(([left, right]) => {
        if (cancelled) return;
        setFrameSets({
          left: { frames: left.frames },
          right: { frames: right.frames },
        });
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Video frame extraction failed, falling back:", err);
        setExtractionFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [isTouch]);

  // Keep the canvas's backing resolution in sync with its on-screen size.
  useEffect(() => {
    if (isTouch) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(container.clientWidth * dpr);
      canvas.height = Math.round(container.clientHeight * dpr);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    return () => ro.disconnect();
  }, [isTouch]);

  // Desktop pointer-scrub: mousemove only records where the pointer wants
  // the clip to be (cheap); a per-frame loop eases toward that target and
  // draws the corresponding pre-decoded frame to the canvas.
  useEffect(() => {
    if (isTouch || !frameSets) return;

    const targetProgressRef = { current: 0 };
    const currentProgressRef = { current: 0 };
    const pendingSideRef = { current: activeSideRef.current };
    let lastDrawnKey = "";

    const onMove = (e: MouseEvent) => {
      const width = window.innerWidth;
      const centerX = width / 2;
      const deadZone = Math.max(30, width * 0.05);
      const deadZoneLeftEdge = centerX - deadZone;
      const deadZoneRightEdge = centerX + deadZone;
      const x = e.clientX;

      if (x >= deadZoneLeftEdge && x <= deadZoneRightEdge) {
        // Dead zone: keep last-active clip, ease back to frame 0.
        targetProgressRef.current = 0;
        return;
      }

      if (x < deadZoneLeftEdge) {
        pendingSideRef.current = "right";
        targetProgressRef.current = Math.min(
          1,
          Math.max(0, (deadZoneLeftEdge - x) / deadZoneLeftEdge)
        );
      } else {
        pendingSideRef.current = "left";
        const range = width - deadZoneRightEdge;
        targetProgressRef.current = Math.min(
          1,
          Math.max(0, (x - deadZoneRightEdge) / range)
        );
      }
    };

    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      if (pendingSideRef.current !== activeSideRef.current) {
        activeSideRef.current = pendingSideRef.current;
        currentProgressRef.current = targetProgressRef.current;
      }

      // Ease current -> target so fast mouse motion still glides.
      currentProgressRef.current +=
        (targetProgressRef.current - currentProgressRef.current) * 0.55;

      const frames = frameSets[activeSideRef.current].frames;
      if (frames.length === 0) return;

      const index = Math.round(
        currentProgressRef.current * (frames.length - 1)
      );
      const key = `${activeSideRef.current}:${index}:${canvas.width}x${canvas.height}`;
      if (key === lastDrawnKey) return; // nothing changed, skip the draw
      lastDrawnKey = key;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      drawCover(ctx, frames[index], canvas.width, canvas.height);
    };

    window.addEventListener("mousemove", onMove);
    gsap.ticker.add(tick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      gsap.ticker.remove(tick);
    };
  }, [isTouch, frameSets]);

  // --- Touch/mobile (and the pre-decode-failed fallback): simple
  // alternating autoplay, streamed directly. No scrubbing happens here, so
  // the keyframe-sparsity problem above never comes up and there's no need
  // to pre-decode anything.
  useEffect(() => {
    if (!useSimpleVideo) return;
    const left = leftVideoRef.current;
    const right = rightVideoRef.current;
    if (!left || !right) return;

    const applyActiveSide = (side: "left" | "right") => {
      activeSideRef.current = side;
      left.style.display = side === "left" ? "block" : "none";
      right.style.display = side === "right" ? "block" : "none";
    };

    if (prefersReducedMotion) {
      applyActiveSide("left");
      left.pause();
      right.pause();
      return;
    }

    applyActiveSide("left");
    left.currentTime = 0;
    left.play().catch(() => {});

    const onLeftEnded = () => {
      applyActiveSide("right");
      right.currentTime = 0;
      right.play().catch(() => {});
    };
    const onRightEnded = () => {
      applyActiveSide("left");
      left.currentTime = 0;
      left.play().catch(() => {});
    };

    left.addEventListener("ended", onLeftEnded);
    right.addEventListener("ended", onRightEnded);
    return () => {
      left.removeEventListener("ended", onLeftEnded);
      right.removeEventListener("ended", onRightEnded);
      left.pause();
      right.pause();
    };
  }, [useSimpleVideo, prefersReducedMotion]);

  useEffect(() => {
    if (!useSimpleVideo) return;
    const left = leftVideoRef.current;
    const right = rightVideoRef.current;
    if (!left || !right) return;
    const markLoaded = () => setVideosLoaded((c) => c + 1);
    left.addEventListener("loadeddata", markLoaded, { once: true });
    right.addEventListener("loadeddata", markLoaded, { once: true });
    return () => {
      left.removeEventListener("loadeddata", markLoaded);
      right.removeEventListener("loadeddata", markLoaded);
    };
  }, [useSimpleVideo]);

  // Report simple-video progress from its own effect (not from inside the
  // setVideosLoaded updater above) — calling another component's setState
  // from within a state updater fires while React is still mid-render,
  // which is exactly what "Cannot update a component while rendering a
  // different component" warns about.
  useEffect(() => {
    if (!useSimpleVideo) return;
    onProgressRef.current?.(Math.round((videosLoaded / 2) * 100));
  }, [useSimpleVideo, videosLoaded]);

  const ready = useSimpleVideo ? videosLoaded >= 2 : frameSets !== null;

  // Fire onReady exactly once, the first time the hero has something to show.
  const hasFiredReadyRef = useRef(false);
  useEffect(() => {
    if (ready && !hasFiredReadyRef.current) {
      hasFiredReadyRef.current = true;
      onReady?.();
    }
  }, [ready, onReady]);

  return (
    <div
      ref={ref}
      id="main-canvas"
      className="fixed pointer-events-none inset-0 top-[220px] lg:top-0 w-screen h-[calc(100vh-220px)] lg:w-full lg:h-full z-0 overflow-hidden"
      style={{ opacity: ready ? 1 : 0, transition: "opacity 0.3s ease" }}
    >
      <div ref={containerRef} className="absolute inset-0">
        {!useSimpleVideo && (
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full"
          />
        )}
        {useSimpleVideo && (
          <>
            <video
              ref={leftVideoRef}
              muted
              playsInline
              preload="auto"
              className="absolute inset-0 w-full h-full object-cover"
              style={{ display: "none" }}
              src={LEFT_VIDEO_URL}
            />
            <video
              ref={rightVideoRef}
              muted
              playsInline
              preload="auto"
              className="absolute inset-0 w-full h-full object-cover"
              style={{ display: "block" }}
              src={RIGHT_VIDEO_URL}
            />
          </>
        )}
      </div>
    </div>
  );
});

export default VideoCanvas;
