import { motion } from "motion/react";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

export default function Logo() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE, delay: 0 }}
      className="fixed z-20 pointer-events-none top-4 left-4 lg:top-8 lg:left-8 w-[124px] sm:w-[266px] lg:w-[355px]"
      style={{ mixBlendMode: "exclusion" }}
    >
      <svg viewBox="0 0 355 110" width="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <text
          x="0"
          y="72"
          fontFamily="'Inter Tight', sans-serif"
          fontWeight="500"
          fontSize="72"
          letterSpacing="-4"
          fill="white"
        >
          prmpt
        </text>
        <circle cx="280" cy="30" r="24.5" stroke="white" strokeWidth="2.5" />
        <text
          x="280"
          y="40"
          textAnchor="middle"
          fontFamily="'Inter Tight', sans-serif"
          fontWeight="500"
          fontSize="26"
          letterSpacing="-1"
          fill="white"
        >
          P
        </text>
      </svg>
    </motion.div>
  );
}
