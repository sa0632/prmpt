import { motion } from "motion/react";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

export default function Caption() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE, delay: 0.3 }}
      className="fixed z-20 pointer-events-none left-4 lg:left-8 w-[calc(100vw-32px)] sm:w-[calc(50vw-48px)] lg:w-[692px] top-[118px] sm:top-[180px] lg:top-[244px]"
      style={{
        mixBlendMode: "exclusion",
        fontFamily: "'Inter Tight', sans-serif",
        fontWeight: 500,
        fontSize: 12,
        lineHeight: "140%",
        letterSpacing: "-0.04em",
        color: "#FFFFFF",
      }}
    >
      Prmpt is an independent label producing limited archival releases in
      small, numbered batches. Each collection is developed from technical
      fabrics, finished by hand, and retired permanently once the run is
      sold, so no two archives are ever identical.
    </motion.div>
  );
}
