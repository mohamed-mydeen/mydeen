import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

const ScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[200] h-[2px] origin-left pointer-events-none bg-[#181818] dark:bg-[#E8D2B5]"
      style={{ scaleX }}
    />
  );
};

export default ScrollProgress;
