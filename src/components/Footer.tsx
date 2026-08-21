import { forwardRef } from "react";

const Footer = forwardRef<HTMLDivElement>(function Footer(_, ref) {
  return (
    <div
      ref={ref}
      id="outro-footer"
      className="fixed z-20 pointer-events-none flex left-4 bottom-6 right-4 justify-between lg:right-auto lg:left-4 lg:bottom-8 lg:gap-20"
      style={{ mixBlendMode: "exclusion", opacity: 0 }}
    >
      <span
        style={{
          fontFamily: "'Inter Tight', sans-serif",
          fontWeight: 500,
          fontSize: 11,
          letterSpacing: "-0.02em",
          textTransform: "uppercase",
          color: "#fff",
        }}
        className="lg:!text-[13px]"
      >
        PRMPT (R) 2026
      </span>
      <span
        style={{
          fontFamily: "'Inter Tight', sans-serif",
          fontWeight: 500,
          fontSize: 11,
          letterSpacing: "-0.02em",
          textTransform: "uppercase",
          color: "#fff",
        }}
        className="lg:!text-[13px]"
      >
        PRIVACY POLICY
      </span>
    </div>
  );
});

export default Footer;
