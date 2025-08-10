import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { DragCloseDrawer } from "../modals/DragCloseDrawer";
import ContactForm from "./ContactForm";

export const MobileNav = () => {
  const [open, setOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const panelRef = useRef(null);

  // Закрывать по ESC
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Блокируем скролл под шторкой
  useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => (document.body.style.overflow = prev);
    }
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center rounded-md border border-zinc-700 bg-zinc-900/60 px-3 py-2 text-zinc-100"
      >
        <Menu className="h-5 w-5" />
      </button>

      <AnimatePresence>
        {open && (
          <>
            {/* Overlay */}
            <motion.div
              key="overlay"
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[60] bg-black/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            {/* Panel */}
            <motion.aside
              key="panel"
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              className="fixed inset-y-0 left-0 z-[70] w-[88%] max-w-sm bg-zinc-950/95 backdrop-blur px-5 py-6 flex flex-col"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
              // drag-to-close
              drag="x"
              dragElastic={0.04}
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_, info) => {
                if (info.offset.x > 80) setOpen(false);
              }}
            >
              <div className="mb-6 flex items-center justify-between">
                <span className="text-sm tracking-wide text-zinc-300">
                  Menu
                </span>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="rounded-md border border-zinc-700 bg-zinc-900/60 p-2 text-zinc-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto">
                <ul className="space-y-1">
                  <li>
                    <MobileItem href="/threatmap" onClickDone={() => setOpen(false)}>
                      Threat Map
                    </MobileItem>
                  </li>

                  {/* Если нужен сложный Flyout в мобилке — можно сделать отдельную страницу.
                      Здесь ставлю прямую ссылку, поменяй при необходимости */}
                  <li>
                    <MobileItem href="/tools" onClickDone={() => setOpen(false)}>
                      Tools
                    </MobileItem>
                  </li>

                  <li>
                    <MobileItem href="/custom-scan" onClickDone={() => setOpen(false)}>
                      Multiply Scan
                    </MobileItem>
                  </li>
                  <li>
                    <MobileItem href="/pricing" onClickDone={() => setOpen(false)}>
                      Pricing
                    </MobileItem>
                  </li>
                  <li>
                    <MobileItem href="/recent" onClickDone={() => setOpen(false)}>
                      Recent
                    </MobileItem>
                  </li>
                </ul>
              </nav>

              <div className="mt-6 border-t border-zinc-800 pt-4">
                <button
                  onClick={() => {
                    setContactOpen(true);
                  }}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900/70 px-4 py-2.5 text-left text-sm text-zinc-100"
                >
                  Contact Us
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Contact drawer (твой компонент) */}
      <DragCloseDrawer open={contactOpen} setOpen={setContactOpen}>
        <ContactForm />
      </DragCloseDrawer>
    </>
  );
};

const MobileItem = ({ href, children, onClickDone }) => (
  <Link
    href={href}
    onClick={onClickDone}
    className="block rounded-lg px-3 py-3 text-zinc-200 hover:bg-zinc-800/60"
  >
    {children}
  </Link>
);
