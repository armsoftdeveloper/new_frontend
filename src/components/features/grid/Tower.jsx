import { SiGithub } from "react-icons/si";
import { CalloutChip } from "../../utils/CalloutChip";
import { Card } from "../../utils/Card";
import { motion } from "framer-motion";
import {
  FiAward,
  FiBell,
  FiGrid,
  FiMail,
  FiSettings,
  FiUser,
} from "react-icons/fi";
import { useEffect, useState } from "react";
import { CornerBlur } from "@/components/utils/CornerBlur";
import { PulseLine } from "@/components/utils/PulseLine";
import Link from "next/link";

export const Tower = () => {
  return (
    <div className="col-span-1 h-[600px] lg:col-span-4 lg:h-[600px]">
      <Card>
        <PulseLine />
        <CalloutChip>Top Scanners 🛰️</CalloutChip>
        <p className="mb-2 text-2xl">Explore powerful scanners</p>
        <p className="mb-8 text-zinc-400">
          Jump into our advanced cybersecurity scanning tools.
        </p>
        <CornerBlur />
        <Mockup />
      </Card>
    </div>
  );
};

const Mockup = () => (
  <div className="absolute -bottom-4 left-6 h-[340px] w-full overflow-hidden rounded-xl border border-zinc-700 bg-zinc-950/50 sm:h-[370px]">
    <MockupTopBar />
    <div className="flex h-full w-full">
      <MockupSideBar />
      <MockupMain />
    </div>
  </div>
);

const MockupSideBar = () => (
  <div className="h-full w-24 border-r border-zinc-700 bg-zinc-900 p-2">
    <div className="mb-4 flex items-center justify-between ">
      <SiGithub className="text-zinc-700" />
      <FiBell className="text-blue-500" />
    </div>
    <div className="space-y-2">
      <div className="flex items-center gap-1 rounded bg-zinc-700 px-1 py-0.5 text-xs text-zinc-200">
        <FiUser />
        Scanners
      </div>
      <div className="flex items-center gap-1 rounded px-1 py-0.5 text-xs text-zinc-600">
        <FiMail />
        Campaigns
      </div>
      <div className="flex items-center gap-1 rounded px-1 py-0.5 text-xs text-zinc-600">
        <FiAward />
        Goals
      </div>
      <div className="flex items-center gap-1 rounded px-1 py-0.5 text-xs text-zinc-600">
        <FiGrid />
        Tools
      </div>
      <div className="flex items-center gap-1 rounded px-1 py-0.5 text-xs text-zinc-600">
        <FiSettings />
        Settings
      </div>
    </div>
  </div>
);

const MockupTopBar = () => (
  <div className="flex gap-1 border-b border-zinc-700 bg-zinc-950 p-2">
    <div className="size-2 rounded-full bg-red-600"></div>
    <div className="size-2 rounded-full bg-yellow-600"></div>
    <div className="size-2 rounded-full bg-green-600"></div>
  </div>
);

const MockupMain = () => {
  const [scanners, setScanners] = useState([]);

  useEffect(() => {
    const fetchScanners = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;
        const res = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/navigation/`);
        const data = await res.json();
        const scanerCategory = data.find((cat) => cat.slug === "scaner");
      
        if (scanerCategory) {
          const allTools = scanerCategory.subcategories.flatMap((sub) => sub.tools);
          setScanners(allTools);
        }
      } catch (error) {
        console.error("Failed to fetch scanner tools:", error);
      }
    };
  
    fetchScanners();
  }, []);


  return (
    <div className="relative w-full">
      <div className="relative z-0 w-full p-4">
        <div className="w-full border-b border-zinc-700 pb-2 text-xs font-semibold uppercase text-zinc-500">
          <span>Scanners</span>
        </div>

        {scanners.map((tool, i) => (
          <motion.div
            layout
            key={tool.id}
            transition={{
              duration: 0.5,
              ease: "easeInOut",
            }}
            className="relative flex items-center gap-2 py-2 text-xs"
          >
            <Link href={`/tool/${tool.slug}`}>
              <span className="text-zinc-200 hover:underline">{tool.title}</span>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="absolute bottom-0 left-0 right-0 top-1/4 z-10 bg-gradient-to-b from-zinc-950/0 via-zinc-950/90 to-zinc-950" />
    </div>
  );
};
