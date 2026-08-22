import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { animate, scrambleText } from "animejs";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

/**
 * Full-screen gate shown until the hero video frames are decoded.
 *
 * Everything else on the page (Logo, Caption, HeaderNav) renders in white
 * with `mixBlendMode: exclusion`, tuned to sit over the dark hero video —
 * without this screen in front of them, they're invisible white-on-white
 * for however long decoding takes. This sits above all of it at full
 * opacity, in the site's actual ink color, so there's never a blank/broken
 * looking frame.
 *
 * The wordmark uses anime.js's scrambleText, animated onto `innerHTML`
 * (not `textContent` — scrambleText requires innerHTML) in a looping
 * animate() call.
 */
export default function LoadingScreen({
  visible,
  progress,
}: {
  visible: boolean;
  progress: number;
}) {
  const pct = Math.min(100, Math.max(0, Math.round(progress)));
  const wordRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!visible || !wordRef.current) return;

    const anim = animate(wordRef.current, {
      // scrambleText's own timing params control speed — the outer
      // animate() `duration` does nothing here, since scrambleText returns
      // its own per-character tween (from/to/duration/delay) computed from
      // these. revealRate is how fast the reveal wave crosses the text
      // (chars/sec, default 60 — way too fast for a full sentence);
      // settleDuration is how long each character keeps scrambling before
      // landing on its real glyph (default 300ms).
      innerHTML: scrambleText({ revealRate: 6, settleDuration: 900 }),
    });

    return () => {
      anim.pause();
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <p
            ref={wordRef}
            className="text-center"
            style={{
              fontFamily: "'Inter Tight', sans-serif",
              fontWeight: 500,
              fontSize: 32,
              letterSpacing: "-0.03em",
              color: "#000",
              margin: 0,
            }}
          >
            prmpt is now loading
          </p>

          <div className="mt-6 h-[2px] w-[160px] overflow-hidden bg-black/10">
            <motion.div
              className="h-full bg-black"
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.25, ease: EASE }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
