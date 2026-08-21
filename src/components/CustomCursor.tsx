import { useEffect, useRef } from "react";

/**
 * Desktop-only custom cursor that follows the pointer via direct DOM
 * writes (no React re-renders per mousemove). Hidden on touch/small
 * viewports via CSS.
 */
export default function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onMove = (e: MouseEvent) => {
      el.style.left = `${e.clientX}px`;
      el.style.top = `${e.clientY}px`;
    };

    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div
      ref={ref}
      className="fixed z-50 hidden lg:block pointer-events-none"
      style={{
        left: "50%",
        top: "50%",
        transform: "translate(-50%, -50%)",
        mixBlendMode: "exclusion",
      }}
      aria-hidden="true"
    >
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
        <circle
          cx="24"
          cy="24"
          r="22.75"
          stroke="white"
          strokeWidth="2.5"
        />
        <path
          d="M24 14c1.4 0 2.5 1.4 2.5 3.1 0 1.2-.6 2.2-1.5 2.8 1.9.6 3.3 2.6 3.3 5 0 2.9-2 5.1-5 5.9v3.4h-1.6v-3.3c-2.7-.6-4.9-2.7-5-5.6h2c.1 1.8 1.4 3.1 3.3 3.5v-5.6c-2-.5-3.6-1.7-3.6-3.9 0-2 1.6-3.5 3.7-4v-1.3h1.6v1.3c1.6.3 2.9 1.3 3.3 2.9l-1.9.6c-.2-.8-.9-1.4-1.7-1.6v4.9c0-.1 0-.1 0 0Zm-1.6-.3c-.9.3-1.5 1-1.5 1.9 0 1 .6 1.6 1.5 1.9v-3.8Zm1.6 8.6v5.3c1.6-.4 2.7-1.5 2.7-2.9 0-1.4-1.1-2.1-2.7-2.4Z"
          fill="white"
        />
      </svg>
    </div>
  );
}
