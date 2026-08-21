import { forwardRef } from "react";

const ViewButton = forwardRef<HTMLDivElement>(function ViewButton(_, ref) {
  return (
    <div
      ref={ref}
      id="outro-buy"
      className="fixed z-20 pointer-events-none flex items-center justify-center left-4 right-4 bottom-[60px] h-[100px] lg:left-auto lg:right-8 lg:bottom-8 lg:w-[330px] lg:h-[174px]"
      style={{
        mixBlendMode: "exclusion",
        transformOrigin: "right bottom",
        transform: "scale(0)",
        background: "#fff",
        borderRadius: 1335,
      }}
    >
      <span
        style={{
          fontFamily: "'Inter Tight', sans-serif",
          fontWeight: 500,
          fontSize: 72,
          letterSpacing: "-0.04em",
          color: "#fff",
          mixBlendMode: "exclusion",
        }}
        className="lg:!text-[110px]"
      >
        view
      </span>
    </div>
  );
});

export default ViewButton;
