import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import useMeasure from "react-use-measure";
import { motion } from "framer-motion";
import Link from "next/link";

import {
  FiArrowLeft,
  FiArrowRight,
  FiBox,
  FiShield,
  FiUsers,
  FiPhone,
  FiArrowUp,
} from "react-icons/fi";

import { Card } from "@/components/utils/Card";
import { CornerBlur } from "@/components/utils/CornerBlur";
import { SectionHeading } from "@/components/utils/SectionHeading";
import { SectionSubheading } from "@/components/utils/SectionSubheading";

const CARD_WIDTH = 350;
const MARGIN = 20;
const CARD_SIZE = CARD_WIDTH + MARGIN;

const BREAKPOINTS = {
  sm: 640,
  lg: 1024,
};

const icons = [FiArrowUp, FiShield, FiUsers, FiPhone, FiBox];

const Carousel = () => {
  const [ref, { width }] = useMeasure();
  const [offset, setOffset] = useState(0);
  const [tools, setTools] = useState([]);
  const router = useRouter();

  const CARD_BUFFER =
    width > BREAKPOINTS.lg ? 3 : width > BREAKPOINTS.sm ? 2 : 1;

  const CAN_SHIFT_LEFT = offset < 0;
  const CAN_SHIFT_RIGHT =
    Math.abs(offset) < CARD_SIZE * (tools.length - CARD_BUFFER);

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/navigation/`)
      .then((res) => res.json())
      .then((data) => {
        const allTools = data.flatMap((category) =>
          category.subcategories.flatMap((sub) => sub.tools)
        );
        setTools(allTools);
      })
      .catch((err) => console.error("Failed to fetch navigation", err));
  }, []);

  const shiftLeft = () => {
    if (CAN_SHIFT_LEFT) setOffset((pv) => pv + CARD_SIZE);
  };

  const shiftRight = () => {
    if (CAN_SHIFT_RIGHT) setOffset((pv) => pv - CARD_SIZE);
  };

  return (
    <section
      className="relative overflow-hidden border-b border-zinc-700 bg-zinc-900/30 py-12"
      ref={ref}
    >
      <div className="relative z-20 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="mb-12 flex flex-col items-center justify-between gap-6 md:flex-row md:items-end">
            <div className="space-y-3">
              <SectionHeading>Top useful tools</SectionHeading>
              <SectionSubheading>
                Click a tool to explore its capabilities
              </SectionSubheading>
            </div>
            <div className="flex items-center gap-2">
              <button
                className={`rounded-lg border border-zinc-700 bg-zinc-900 p-1.5 text-2xl ${
                  CAN_SHIFT_LEFT ? "" : "opacity-30"
                }`}
                onClick={shiftLeft}
                disabled={!CAN_SHIFT_LEFT}
              >
                <FiArrowLeft />
              </button>
              <button
                className={`rounded-lg border border-zinc-700 bg-zinc-900 p-1.5 text-2xl ${
                  CAN_SHIFT_RIGHT ? "" : "opacity-30"
                }`}
                onClick={shiftRight}
                disabled={!CAN_SHIFT_RIGHT}
              >
                <FiArrowRight />
              </button>
            </div>
          </div>

          <motion.div
            animate={{ x: offset }}
            transition={{ ease: "easeInOut" }}
            className="grid"
            style={{
              gridTemplateColumns: `repeat(${tools.length}, 1fr)`,
            }}
          >
            {tools.map((tool, i) => {
              const Icon = icons[i % icons.length];
              return (
                <Link
                  key={tool.id}
                  href={`/tool/${tool.slug}`}
                  className="shrink-0 hover:scale-[1.02] transition-transform block"
                  style={{ width: CARD_WIDTH, marginRight: MARGIN }}
                >
                  <Card>
                    <Icon className="size-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-700 p-3 text-blue-50" />
                    <p className="mb-1.5 mt-3 text-lg font-medium">{tool.title}</p>
                    <p className="text-sm text-zinc-400">{tool.description}</p>
                  </Card>
                </Link>
              );
            })}
          </motion.div>
        </div>
      </div>

      <CornerBlur />
    </section>
  );
};

export default Carousel;
