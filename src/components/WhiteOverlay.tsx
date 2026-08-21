import { forwardRef } from "react";

const WhiteOverlay = forwardRef<HTMLDivElement>(function WhiteOverlay(_, ref) {
  return (
    <div
      ref={ref}
      id="outro-overlay"
      className="fixed inset-0 pointer-events-none z-[12]"
      style={{ background: "#fff", opacity: 0 }}
    />
  );
});

export default WhiteOverlay;
