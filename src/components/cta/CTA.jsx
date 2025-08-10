import React, { useState } from "react";
import { MaxWidthWrapper } from "../utils/MaxWidthWrapper";
import { SplashButton } from "../buttons/SplashButton";
import { FiArrowRight } from "react-icons/fi";
import { GhostButton } from "../buttons/GhostButton";
import { motion } from "framer-motion";
import { GlowingChip } from "../utils/GlowingChip";
import { useRouter } from "next/router";

export const CTA = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState(null);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const api_url = process.env.NEXT_PUBLIC_API_URL;
      const res = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/subscribe/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err?.email?.[0] || "Something went wrong");
      }

      setSubscribed(true);
      setEmail("");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="relative overflow-hidden border-t border-zinc-700 bg-gradient-to-b from-zinc-900/30 to-zinc-950 py-20">
      <MaxWidthWrapper className="relative z-20 flex flex-col items-center justify-center">
        <motion.div
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1.25, ease: "easeInOut" }}
          className="relative mb-3"
        >
          <GlowingChip>Subscribe 🎉</GlowingChip>
        </motion.div>

        <motion.h1
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1.25, delay: 0.25, ease: "easeInOut" }}
          className="mb-9 max-w-xl text-center text-3xl font-bold leading-tight text-zinc-50 sm:text-4xl md:text-5xl"
        >
          Subscribe to Newsletter
        </motion.h1>

        {subscribed ? (
          <p className="text-green-400 mb-4">Thanks for subscribing!</p>
        ) : (
          <form onSubmit={handleSubscribe} className="mb-6 w-full max-w-md">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Your email address"
                className="flex-1 rounded-md bg-neutral-800 px-4 py-2 text-sm text-white focus:outline-none"
              />
              <SplashButton type="submit" className="flex items-center gap-2">
                Subscribe
              </SplashButton>
            </div>
            {/* {error && <p className="text-red-400 mt-2 text-sm">{error}</p>} */}
          </form>
        )}

      </MaxWidthWrapper>

      <div className="absolute inset-0 z-0 bg-grid-zinc-700/50" />
      <div className="absolute inset-0 bg-gradient-to-b from-zinc-900/0 to-zinc-950" />
    </section>
  );
};
