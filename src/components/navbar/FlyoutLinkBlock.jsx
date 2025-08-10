import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";

const FlyoutLinkBlock = () => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;
        const res = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/navigation/`);
        const data = await res.json();
        setCategories(data);
      } catch (error) {
        console.error("Failed to fetch navigation:", error);
      }
    };

    fetchCategories();
  }, []);

  return (
    <div className="flex gap-4">
      {categories.map((category) => (
        <FlyoutLink
          key={category.slug}
          href="#"
          FlyoutContent={() => <CategoryDropdownContent category={category} />}
        >
          {category.name}
        </FlyoutLink>
      ))}
    </div>
  );
};

const FlyoutLink = ({ children, href, FlyoutContent }) => {
  const [open, setOpen] = useState(false);
  const showFlyout = FlyoutContent && open;

  return (
    <div
      className="relative w-fit h-fit"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <Link
        href={href}
        className="group flex items-center gap-0.5 text-xs text-zinc-200 transition-colors hover:text-zinc-50 sm:text-sm relative"
      >
        {children}
        <span
          style={{ transform: showFlyout ? "scaleX(1)" : "scaleX(0)" }}
          className="absolute -bottom-2 -left-2 -right-2 h-1 origin-left scale-x-0 rounded-full bg-indigo-300 transition-transform duration-300 ease-out"
        />
      </Link>

      <AnimatePresence>
        {showFlyout && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            style={{ translateX: "-50%" }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="absolute left-1/2 top-12 z-50 bg-white text-black shadow-xl"
          >
            <div className="absolute -top-6 left-0 right-0 h-6 bg-transparent" />
            <div className="absolute left-1/2 top-0 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-white" />
            <FlyoutContent />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const CategoryDropdownContent = ({ category }) => {
  return (
    <div className="w-[400px] max-h-[400px] overflow-y-auto p-4 text-black">
      {category.subcategories.map((sub) => (
        <div key={sub.slug} className="mb-4">
          <p className="text-sm font-semibold text-zinc-700">{sub.name}</p>
          <ul className="ml-2 mt-1 space-y-1">
            {sub.tools.map((tool) => (
              <li key={tool.id}>
                <Link
                  href={`/tool/${tool.slug}`}
                  className="text-sm text-zinc-600 hover:underline"
                >
                  {tool.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

export default FlyoutLinkBlock;
