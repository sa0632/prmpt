import { motion } from "motion/react";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

export default function HeaderNav() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE, delay: 0.15 }}
      className="fixed z-20 pointer-events-none flex items-center justify-between top-4 right-4 lg:top-8 lg:right-8 w-auto lg:w-[330px] h-[30px]"
      style={{ mixBlendMode: "exclusion" }}
    >
      <span
        className="hidden lg:inline"
        style={{
          fontFamily: "'Inter Tight', sans-serif",
          fontWeight: 500,
          fontSize: 15,
          textTransform: "uppercase",
          color: "#fff",
        }}
      >
        ABOUT
      </span>
      <div className="flex items-center gap-5 lg:gap-[50px]">
        <svg
          viewBox="0 0 40 40"
          className="w-6 h-6 lg:w-[30px] lg:h-[30px]"
          fill="none"
        >
          <path d="M0 14H40" stroke="white" strokeWidth="2.5" />
          <path d="M0 26H40" stroke="white" strokeWidth="2.5" />
        </svg>
        <span
          style={{
            fontFamily: "'Inter Tight', sans-serif",
            fontWeight: 500,
            fontSize: 13,
            color: "#fff",
          }}
          className="lg:!text-[15px]"
        >
          [ CART ]
        </span>
      </div>
    </motion.div>
  );
}
