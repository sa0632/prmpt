import { forwardRef } from "react";
import { motion } from "motion/react";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

const ProductInfo = forwardRef<HTMLDivElement>(function ProductInfo(_, ref) {
  return (
    <motion.div
      ref={ref}
      id="outro-info"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: EASE, delay: 0.45 }}
      data-outro-offset-desktop={166}
      data-outro-offset-mobile={132}
      className="fixed z-20 pointer-events-none flex flex-col items-center left-0 right-0 bottom-12 lg:left-auto lg:right-8 lg:bottom-20 lg:w-[330px]"
      style={{ mixBlendMode: "exclusion" }}
    >
      <div className="flex flex-col items-start w-[252px] lg:w-full mb-3 lg:mb-8">
        <div className="relative w-5 h-5 lg:w-[30px] lg:h-[30px] mb-2">
          <svg viewBox="0 0 40 40" className="w-full h-full" fill="none">
            <circle
              cx="20"
              cy="20"
              r="18.75"
              stroke="white"
              strokeWidth="2"
              className="lg:[stroke-width:2.5]"
            />
          </svg>
          <span
            id="circle-symbol"
            className="absolute inset-0 flex items-center justify-center"
            style={{
              fontFamily: "'Inter Tight', sans-serif",
              fontWeight: 500,
              fontSize: 10,
              letterSpacing: "-0.04em",
              textTransform: "uppercase",
              color: "#fff",
            }}
          >
            8
          </span>
        </div>
        <div
          style={{
            fontFamily: "'Inter Tight', sans-serif",
            fontWeight: 500,
            fontSize: 20,
            lineHeight: "100%",
            textAlign: "center",
            letterSpacing: "-0.04em",
            textTransform: "uppercase",
            color: "#fff",
          }}
          className="lg:!text-[30px] w-full"
        >
          ARCHIVE COLLECTION
          <br />
          &quot;PRMPT&quot;
        </div>
      </div>
      <div
        style={{
          fontFamily: "'Inter Tight', sans-serif",
          fontWeight: 500,
          fontSize: 60,
          lineHeight: "100%",
          textAlign: "center",
          letterSpacing: "-0.04em",
          color: "#fff",
        }}
        className="lg:!text-[80px]"
      >
        $97,33
      </div>
    </motion.div>
  );
});

export default ProductInfo;
