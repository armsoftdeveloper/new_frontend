import { motion } from "framer-motion";
import TrueFocus from "../texts/TrueFocus";

const BarLoaderBlock = () => {
  return (
    <div className="fixed inset-0 z-[9999] bg-zinc-900 grid place-items-center">
      <BarLoader />
    </div>
  );
};

const variants = {
  initial: {
    scaleY: 0.5,
    opacity: 0,
  },
  animate: {
    scaleY: 1,
    opacity: 1,
    transition: {
      repeat: Infinity,
      repeatType: "mirror",
      duration: 1,
      ease: "circIn",
    },
  },
};

const BarLoader = () => {
  return (
<div className="flex flex-col items-center">
  <motion.div
    transition={{
      staggerChildren: 0.25,
    }}
    initial="initial"
    animate="animate"
    className="flex items-center gap-2"
  >
    <motion.div variants={variants} className="h-12 w-2 bg-white" />
    <motion.div variants={variants} className="h-12 w-2 bg-white" />
    <motion.div variants={variants} className="h-12 w-2 bg-white" />
    <motion.div variants={variants} className="h-12 w-2 bg-white" />
    <motion.div variants={variants} className="h-12 w-2 bg-white" />
  </motion.div>

  <div className="mt-4">
    <TrueFocus 
      sentence="Cyber Hack"
      manualMode={false}
      blurAmount={5}
      borderColor="red"
      animationDuration={2}
      pauseBetweenAnimations={1}
    />
  </div>
</div>

  );
};

export default BarLoaderBlock;
