"use client";
import Link from "next/link";

const ThreatMap = () => {
  return (
    <div className="min-h-screen bg-black py-8 px-4 mt-20">
      <div className="rounded-lg overflow-hidden shadow-lg border border-zinc-800">
        <iframe
          src="https://threatmap.checkpoint.com/"
          width="100%"
          height="600"
          style={{ border: "none" }}
          allowFullScreen
          loading="lazy"
        />
      </div>
    </div>
  );
};

export default ThreatMap;
