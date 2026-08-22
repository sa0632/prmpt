import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

import CustomCursor from "./components/CustomCursor";
import Logo from "./components/Logo";
import Caption from "./components/Caption";
import HeaderNav from "./components/HeaderNav";
import ProductInfo from "./components/ProductInfo";
import ViewButton from "./components/ViewButton";
import VideoCanvas from "./components/VideoCanvas";
import WhiteOverlay from "./components/WhiteOverlay";
import Footer from "./components/Footer";
import GalleryPanel, { type GalleryCardRefs } from "./components/GalleryPanel";
import LoadingScreen from "./components/LoadingScreen";
import { CIRCLE_SYMBOLS } from "./lib/assets";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const spacerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const innerWrapperRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<GalleryCardRefs[]>([]);
  const outroInfoRef = useRef<HTMLDivElement>(null);
  const outroBuyRef = useRef<HTMLDivElement>(null);
  const outroOverlayRef = useRef<HTMLDivElement>(null);
  const outroFooterRef = useRef<HTMLDivElement>(null);

  const maxScrollRef = useRef(0);
  const lastSymbolChangeRef = useRef(0);
  const lastScrollYRef = useRef(-1);

  // Keep the page pinned in place while the loading screen is up, so there's
  // nothing to scroll past before the hero is actually ready to show.
  useEffect(() => {
    if (!isLoading) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [isLoading]);

  // Recompute spacer / scrollable height whenever gallery content changes size.
  useEffect(() => {
    const recompute = () => {
      const inner = innerWrapperRef.current;
      const spacer = spacerRef.current;
      if (!inner || !spacer) return;
      const vh = window.innerHeight;
      const contentHeight = inner.scrollHeight;
      const maxScroll = Math.max(0, contentHeight - vh);
      maxScrollRef.current = maxScroll;
      spacer.style.height = `${vh + maxScroll + 2 * vh}px`;
    };

    // Initial guess before images are measured.
    if (spacerRef.current) spacerRef.current.style.height = "500vh";

    recompute();
    const ro = new ResizeObserver(recompute);
    if (innerWrapperRef.current) ro.observe(innerWrapperRef.current);
    window.addEventListener("resize", recompute);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", recompute);
    };
  }, []);

  useGSAP(() => {
    const tick = () => {
      const scrollY = window.scrollY;
      const vh = window.innerHeight;
      const maxScroll = maxScrollRef.current;
      const isDesktop = window.innerWidth >= 1024;
      const outroOffset = isDesktop ? 166 : 132;

      // --- Panel slide (phase 1: 0 -> vh) ---
      const panelOffset = Math.max(0, vh - scrollY);
      if (panelRef.current) {
        panelRef.current.style.transform = `translateY(${panelOffset}px)`;
      }

      // --- Inner wrapper scroll (phase 2: scrollY > vh) ---
      const wrapOffset = scrollY > vh ? -(scrollY - vh) : 0;
      if (innerWrapperRef.current) {
        innerWrapperRef.current.style.transform = `translateY(${wrapOffset}px)`;
      }

      // --- Video visibility ---
      if (canvasRef.current) {
        canvasRef.current.style.visibility =
          scrollY > vh ? "hidden" : "visible";
      }

      // --- Card scale in/out ---
      for (const { cell, card } of cardsRef.current) {
        if (!cell || !card) continue;
        const rect = cell.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top >= vh) {
          card.style.transform = "scale(0)";
          continue;
        }
        const enterScale = clamp01((vh - rect.top) / (vh * 0.6));
        const exitScale = clamp01(rect.bottom / (vh * 0.4));
        const scale = Math.min(enterScale, exitScale);
        card.style.transform = `scale(${scale})`;
      }

      // --- Outro progress ---
      const outroStart = vh + maxScroll;
      const progress = clamp01((scrollY - outroStart) / (vh - 100));

      if (outroOverlayRef.current) {
        outroOverlayRef.current.style.opacity = String(progress);
      }
      if (outroInfoRef.current) {
        outroInfoRef.current.style.transform = `translateY(${
          -progress * outroOffset
        }px)`;
      }
      if (outroBuyRef.current) {
        outroBuyRef.current.style.transform = `scale(${progress})`;
      }
      if (outroFooterRef.current) {
        outroFooterRef.current.style.opacity = String(progress);
      }

      // --- Circle symbol randomization on scroll (throttled 80ms) ---
      const now = performance.now();
      if (
        scrollY !== lastScrollYRef.current &&
        now - lastSymbolChangeRef.current > 80
      ) {
        lastScrollYRef.current = scrollY;
        lastSymbolChangeRef.current = now;
        const el = document.getElementById("circle-symbol");
        if (el) {
          const symbol =
            CIRCLE_SYMBOLS[Math.floor(Math.random() * CIRCLE_SYMBOLS.length)];
          el.textContent = symbol;
        }
      }
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, []);

  return (
    <div
      id="scroll-spacer"
      ref={spacerRef}
      className="relative bg-white"
      style={{ userSelect: "none", height: "500vh" }}
    >
      <LoadingScreen visible={isLoading} progress={loadProgress} />
      <CustomCursor />
      <Logo />
      <Caption />
      <HeaderNav />
      <ProductInfo ref={outroInfoRef} />
      <ViewButton ref={outroBuyRef} />
      <VideoCanvas
        ref={canvasRef}
        onReady={() => setIsLoading(false)}
        onProgress={setLoadProgress}
      />
      <WhiteOverlay ref={outroOverlayRef} />
      <Footer ref={outroFooterRef} />
      <GalleryPanel
        panelRef={panelRef}
        innerWrapperRef={innerWrapperRef}
        cardsRef={cardsRef}
      />
    </div>
  );
}
