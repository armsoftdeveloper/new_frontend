import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export const Logos = () => {
  return (
    <section className="relative mx-auto max-w-7xl overflow-hidden border-b border-zinc-700 py-6">
      <span className="mx-auto mb-9 block w-fit bg-gradient-to-br from-zinc-200 to-zinc-500 bg-clip-text text-center text-lg text-transparent">
        Trusted by companies of all sizes
      </span>

      <div className="overflow-hidden">
        <TranslateWrapper />
      </div>

      <div className="absolute bottom-0 left-0 top-0 w-1/3 max-w-64 bg-gradient-to-r from-zinc-950 to-zinc-950/0" />
      <div className="absolute bottom-0 right-0 top-0 w-1/3 max-w-64 bg-gradient-to-l from-zinc-950 to-zinc-950/0" />
    </section>
  );
};

const TranslateWrapper = () => {
  const [logos, setLogos] = useState([]);

  useEffect(() => {
    const fetchLogos = async () => {
      try {
        const res = await fetch("http://ec2-54-92-150-94.compute-1.amazonaws.com/api/landing-slider/");
        const data = await res.json();
        const published = data.filter((item) => item.is_published);
        setLogos(published);
      } catch (err) {
        console.error("Failed to fetch logos:", err);
      }
    };

    fetchLogos();
  }, []);

  const allLogos = [...logos, ...logos];

  return (
    <motion.div
      initial={{ x: 0 }}
      animate={{ x: "-50%" }}
      transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
      className="flex w-max gap-16 px-6"
    >
      {allLogos.map((logo, index) => (
        <img
          key={`${logo.id}-${index}`}
          src={logo.image_url}
          alt={`Logo ${logo.id}`}
          className="h-12 w-auto object-contain grayscale opacity-80 transition hover:grayscale-0 hover:opacity-100"
        />
      ))}
    </motion.div>
  );
};
