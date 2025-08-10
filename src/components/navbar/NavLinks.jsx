import React, { useState } from "react";
import { NavLink } from "./NavLink";
import FlyoutLinkBlock from "./FlyoutLinkBlock";
import { DragCloseDrawer } from "../modals/DragCloseDrawer";
import ContactForm from "./ContactForm";

export const NavLinks = () => {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <>
      <ul className="flex gap-3 text-zinc-400 md:gap-5">
        <li>
          <NavLink href="/threatmap">Threat Map</NavLink>
        </li>
        <li>
          <FlyoutLinkBlock />
        </li>
         <li>
          <NavLink href="/custom-scan">Multiply Scan</NavLink>
        </li>
        <li>
          <NavLink href="/pricing">Pricing</NavLink>
        </li>
        <li>
          <NavLink href="/recent">Recent</NavLink>
        </li>
        <li>
          <button
            onClick={() => setContactOpen(true)}
            className="group flex items-center gap-0.5 text-xs text-zinc-200 transition-colors hover:text-zinc-50 sm:text-sm"
          >
            Contact Us
          </button>
        </li>
      </ul>

      <DragCloseDrawer open={contactOpen} setOpen={setContactOpen}>
        <ContactForm />
      </DragCloseDrawer>
    </>
  );
};
