import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

const NUM_BLOCKS = 5;
const BLOCK_SIZE = 32;
const DURATION_IN_MS = 175;
const DURATION_IN_SECS = DURATION_IN_MS * 0.001;

const TRANSITION = {
  ease: "easeInOut",
  duration: DURATION_IN_SECS,
};

export const ScanLoader = ({ loading }) => (
  <div className="grid h-72 place-content-center bg-neutral-950 p-4">
    {loading && <ShuffleLoader />}
  </div>
);

const ShuffleLoader = () => {
  const [blocks, setBlocks] = useState(
    Array.from({ length: NUM_BLOCKS }, (_, i) => i)
  );

  useEffect(() => {
    let mounted = true;

    const shuffle = async () => {
      while (mounted) {
        await delay(DURATION_IN_MS * 2);

        const [i1, i2] = pickTwoRandom(blocks.length);

        setBlocks((prev) => {
          const copy = [...prev];
          [copy[i1], copy[i2]] = [copy[i2], copy[i1]];
          return copy;
        });

        await delay(DURATION_IN_MS * 4);
      }
    };

    shuffle();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="flex gap-1">
      {blocks.map((id) => (
        <motion.div
          layout
          key={id}
          style={{
            width: BLOCK_SIZE,
            height: BLOCK_SIZE,
          }}
          transition={TRANSITION}
          className="bg-white"
        />
      ))}
    </div>
  );
};

const pickTwoRandom = (len) => {
  const i1 = Math.floor(Math.random() * len);
  let i2 = Math.floor(Math.random() * len);
  while (i2 === i1) i2 = Math.floor(Math.random() * len);
  return [i1, i2];
};

const delay = (ms) => new Promise((res) => setTimeout(res, ms));
