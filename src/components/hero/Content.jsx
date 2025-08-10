import { FiArrowRight } from "react-icons/fi";
import { MaxWidthWrapper } from "../utils/MaxWidthWrapper";
import { motion } from "framer-motion";
import { SplashButton } from "../buttons/SplashButton";
import { GhostButton } from "../buttons/GhostButton";
import { GlowingChip } from "../utils/GlowingChip";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

const fetchLandingContent = async () => {
  const res = await fetch("http://ec2-54-92-150-94.compute-1.amazonaws.com/api/landing/");
  if (!res.ok) throw new Error("Failed to fetch landing content");
  return res.json();
};

export const Content = ({ setOpen, setDrawerContent }) => {
  const router = useRouter();
  const [landingData, setLandingData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLandingContent()
      .then((data) => setLandingData(data))
      .catch(setError);
  }, []);

  const handleLearnMore = () => {
    if (landingData?.descriptions?.length) {
      setDrawerContent(landingData.descriptions.join("\n\n"));
    } else {
      setDrawerContent("No description available.");
    }
    setOpen(true);
  };

  if (error) return <div className="text-red-500">Failed to load landing content</div>;
  if (!landingData) return <div className="text-white">Loading...</div>;

  return (
    <div className="relative w-full h-full overflow-hidden">
      {landingData.background_video_url && (
        <video
          className="absolute top-0 left-0 w-full h-full object-cover z-0"
          src={landingData.background_video_url}
          autoPlay
          loop
          muted
          playsInline
        />
      )}

      <MaxWidthWrapper className="relative z-20 flex flex-col items-center justify-center pb-12 pt-24 md:pb-36 md:pt-36">
        <motion.div
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1.25, ease: "easeInOut" }}
        >
          <GlowingChip>Cyber Sec</GlowingChip>
        </motion.div>

        <motion.h1
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1.25, delay: 0.25, ease: "easeInOut" }}
          className="mb-3 text-center text-3xl font-bold leading-tight text-zinc-50 sm:text-4xl md:text-5xl lg:text-8xl"
        >
          {landingData.title}
        </motion.h1>

        <motion.p
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1.25, delay: 0.5, ease: "easeInOut" }}
          className="mb-9 max-w-2xl text-center text-base text-zinc-300 sm:text-lg md:text-xl"
        >
          {landingData.description}
        </motion.p>

        <motion.div
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1.25, delay: 0.75, ease: "easeInOut" }}
          className="flex flex-col items-center gap-4 sm:flex-row"
        >
          <SplashButton onClick={() => router.push("/signin")} className="flex items-center gap-2">
            Try it free
            <FiArrowRight />
          </SplashButton>

          <GhostButton
            onClick={handleLearnMore}
            className="rounded-md px-4 py-2 text-lg text-zinc-100"
          >
            Learn more
          </GhostButton>
        </motion.div>
      </MaxWidthWrapper>
    </div>
  );
};
