import React, { useRef, useEffect, useState } from "react";
import { useScroll, motion, useTransform } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";
import { FaHatCowboy } from "react-icons/fa6";

const CARD_HEIGHT = 500;

const TEAM_COLORS = {
  purple: "#9f7aea",
  red: "#f56565",
  blue: "#4299e1",
};

const TEAM_BACKGROUNDS = {
  red: "#2e0808",
  purple: "black",
  blue: "white",
};

export default function TeamService() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchCards() {
      setLoading(true);
      setError(null);
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
        const res = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/team-services/`);
        if (!res.ok) throw new Error("Failed to load cards data");
        const data = await res.json();

        const cardsWithIds = data.map((item) => ({
          ...item,
          routeTo: item.routeTo || "#",
          id: item.id,
        }));

        setCards(cardsWithIds);
      } catch (e) {
        setError(e.message || "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchCards();
  }, []);

  if (loading)
    return (
      <div className="text-white p-4 text-center text-lg font-semibold">
        Loading...
      </div>
    );

  if (error)
    return (
      <div className="text-red-500 p-4 text-center text-lg font-semibold">
        {error}
      </div>
    );

  const allCards = [
    {
      id: "field-services",
      title: "Field Services",
      description:
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
      team: "field",
    },
    ...cards,
  ];

  return (
    <>
      <div ref={ref} className="relative ">
        {allCards.map((card, idx) => (
          <Card
            key={card.id}
            card={card}
            scrollYProgress={scrollYProgress}
            position={idx + 1}
            total={allCards.length}
          />
        ))}
      </div>
    </>
  );
}

const Card = ({ position, card, scrollYProgress, total }) => {
  const scaleFromPct = (position - 1) / total;
  const y = useTransform(scrollYProgress, [scaleFromPct, 1], [0, -CARD_HEIGHT]);

  // Для Field Services своя цветовая схема
  if (card.team === "field") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: position * 0.3, type: "spring", stiffness: 100 }}
        style={{
          height: CARD_HEIGHT,
          y: position === total ? undefined : y,
          background: "white",
          color: "black",
        }}
        className="sticky top-0 flex w-full origin-top flex-col items-center justify-center px-4"
      >
        <h3 className="mb-6 text-center text-4xl font-semibold md:text-6xl">
          {card.title}
        </h3>

        <p className="mb-8 max-w-lg text-center text-sm md:text-base">
          {card.description}
        </p>
      </motion.div>
    );
  }

  const iconColor = TEAM_COLORS[card.team] || "gray";
  const backgroundColor = TEAM_BACKGROUNDS[card.team] || "white";
  const titleColor =
    card.team === "blue"
      ? TEAM_COLORS.blue
      : backgroundColor === "white"
      ? "black"
      : "white";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: position * 0.3, type: "spring", stiffness: 100 }}
      style={{
        height: CARD_HEIGHT,
        y: position === total ? undefined : y,
        background: backgroundColor,
        color: backgroundColor === "white" ? "black" : "white",
      }}
      className="sticky top-0 flex w-full origin-top flex-col items-center justify-center px-4"
    >
      <FaHatCowboy
        className="mb-4"
        size={80}
        color={iconColor}
        aria-label={`${card.team} team icon`}
      />

      <h3
        className="mb-6 text-center text-4xl font-semibold md:text-6xl"
        style={{ color: titleColor }}
      >
        {card.title}
      </h3>

      <p className="mb-8 max-w-lg text-center text-sm md:text-base">
        {card.description}
      </p>
    </motion.div>
  );
};
