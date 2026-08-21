import { useMemo, type MutableRefObject, type RefObject } from "react";
import { GALLERY_IMAGES } from "../lib/assets";
import { buildLayout } from "../lib/layout";
import { useMediaQuery } from "../hooks/useMediaQuery";

export interface GalleryCardRefs {
  cell: HTMLDivElement | null;
  card: HTMLDivElement | null;
}

interface GalleryPanelProps {
  panelRef: RefObject<HTMLDivElement | null>;
  innerWrapperRef: RefObject<HTMLDivElement | null>;
  cardsRef: MutableRefObject<GalleryCardRefs[]>;
}

export default function GalleryPanel({
  panelRef,
  innerWrapperRef,
  cardsRef,
}: GalleryPanelProps) {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const isTablet = useMediaQuery("(min-width: 640px)");
  const cols = isDesktop ? 4 : isTablet ? 3 : 2;

  const rows = useMemo(
    () => buildLayout(GALLERY_IMAGES.length, cols),
    [cols]
  );

  cardsRef.current = [];

  return (
    <div
      ref={panelRef}
      className="fixed inset-0 z-10"
      style={{
        background: "#000",
        transform: "translateY(100vh)",
        willChange: "transform",
      }}
    >
      <div
        ref={innerWrapperRef}
        className="w-full"
        style={{ paddingTop: "min(400px, 40vh)", willChange: "transform" }}
      >
        <div className="w-full px-4 lg:px-8 pb-32 flex flex-col gap-4 lg:gap-6">
          {rows.map((row, rowIndex) => (
            <div
              key={rowIndex}
              className="grid gap-4 lg:gap-6"
              style={{
                gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              }}
            >
              {row.map((imgIdx, colIndex) => {
                if (imgIdx === -1) {
                  return (
                    <div key={colIndex} style={{ aspectRatio: "2 / 3" }} />
                  );
                }
                const origin =
                  colIndex < cols / 2 ? "right bottom" : "left bottom";
                const entry: GalleryCardRefs = { cell: null, card: null };
                const entryIndex = cardsRef.current.push(entry) - 1;
                return (
                  <div
                    key={colIndex}
                    ref={(el) => {
                      cardsRef.current[entryIndex].cell = el;
                    }}
                    className="relative"
                    style={{ aspectRatio: "2 / 3" }}
                  >
                    <div
                      ref={(el) => {
                        cardsRef.current[entryIndex].card = el;
                      }}
                      className="bp-card absolute inset-0 overflow-hidden"
                      style={{
                        transform: "scale(0)",
                        transformOrigin: origin,
                      }}
                    >
                      <img
                        src={GALLERY_IMAGES[imgIdx]}
                        alt={`prmpt archive piece ${imgIdx + 1}`}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        draggable={false}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
