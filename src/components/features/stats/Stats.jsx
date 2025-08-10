import React, { useEffect, useRef, useState } from "react";
import { animate, useInView } from "framer-motion";
import { CornerBlur } from "@/components/utils/CornerBlur";

export const Stats = () => {
  const [stats, setStats] = useState([]);

  useEffect(() => {
    fetch("http://ec2-54-92-150-94.compute-1.amazonaws.com/api/statistics/")
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch((err) => console.error("Failed to fetch statistics", err));
  }, []);

  return (
    <div className="relative overflow-hidden border-y border-zinc-700 bg-zinc-900/30">
      <div className="relative z-20 mx-auto max-w-3xl px-4 py-12">
        <h2 className="mx-auto mb-9 block w-fit bg-gradient-to-br from-zinc-200 to-zinc-500 bg-clip-text text-center text-lg text-transparent">
          Real-time Security Stats
        </h2>

        <div className="flex flex-col items-center justify-center sm:flex-row flex-wrap gap-y-6">
          {stats.map((stat, i) => (
            <React.Fragment key={stat.id}>
              <Stat
                num={parseFloat(stat.value)}
                subheading={stat.title}
                suffix={stat.suffix || ""}
              />
              {i !== stats.length - 1 && (
                <div className="h-[1px] w-12 bg-zinc-600 sm:h-12 sm:w-[1px] hidden sm:block" />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <CornerBlur />
    </div>
  );
};

const Stat = ({ num, subheading, suffix }) => {
  const ref = useRef(null);
  const isInView = useInView(ref);

  useEffect(() => {
    if (!isInView) return;

    animate(0, num, {
      duration: 2.5,
      onUpdate(value) {
        if (!ref.current) return;
        ref.current.textContent = Math.floor(value).toLocaleString();
      },
    });
  }, [num, isInView]);

  return (
    <div className="flex w-60 flex-col items-center py-8 sm:py-0">
      <p className="mb-2 text-center text-6xl font-semibold text-zinc-50">
        <span ref={ref}></span>
        <span className="text-blue-500">{suffix}</span>
      </p>
      <p className="max-w-48 text-center text-zinc-500">{subheading}</p>
    </div>
  );
};
