import React, { useEffect, useState } from "react";
import { MaxWidthWrapper } from "../utils/MaxWidthWrapper";
import { NavLogo } from "../navbar/NavLogo";
import { SiInstagram, SiX, SiYoutube, SiGithub, SiLinkedin } from "react-icons/si";
import Link from "next/link";
import { DragCloseDrawer } from "../modals/DragCloseDrawer";

export const Footer = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState({ title: "", content: "" });
  const [siteSettings, setSiteSettings] = useState(null);

  const openPolicy = async (type) => {
    let endpoint = "";
    switch (type) {
      case "privacy":
        endpoint = "/api/privacy/";
        break;
      case "terms":
        endpoint = "/api/terms/";
        break;
      case "security":
        endpoint = "/api/security/";
        break;
      case "about":
        endpoint = "/api/about/";
        break;
      default:
        return;
    }

    try {
      const res = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/${endpoint}`);
      const data = await res.json();
      setModalContent({
        title: data.title || "Policy",
        content: data.content || "",
      });
      setModalOpen(true);
    } catch (error) {
      console.error("Failed to fetch policy:", error);
    }
  };

  useEffect(() => {
    fetch("http://ec2-54-92-150-94.compute-1.amazonaws.com/api/site-settings/")
      .then((res) => res.json())
      .then((data) => setSiteSettings(data))
      .catch((err) => console.error("Settings fetch error:", err));
  }, []);

  return (
    <footer className="relative overflow-hidden py-12">
      <MaxWidthWrapper className="relative z-20 grid grid-cols-12 gap-x-1.5 gap-y-6">
        <LogoColumn logoUrl={siteSettings?.logo_url} email={siteSettings?.email} />
        <GenericColumn
          title="Company"
          links={[
            { title: "About", onClick: () => openPolicy("about") },
            { title: "Contact", href: "/#" },
          ]}
        />
        <GenericColumn
          title="Legal"
          links={[
            { title: "Terms & Conditions", onClick: () => openPolicy("terms") },
            { title: "Privacy Policy", onClick: () => openPolicy("privacy") },
            { title: "Security", onClick: () => openPolicy("security") },
          ]}
        />
        <GenericColumn
          title="More"
          links={[
            { title: "Features", href: "/#features" },
            { title: "Testimonials", href: "/#testimonials" },
            { title: "Pricing", href: "/#pricing" },
          ]}
        />
        <GenericColumn
          title="Socials"
          links={[
            { title: "Twitter", href: siteSettings?.twitter_url || "#", Icon: SiX },
            { title: "GitHub", href: siteSettings?.github_url || "#", Icon: SiGithub },
            { title: "LinkedIn", href: siteSettings?.linkedin_url || "#", Icon: SiLinkedin },
          ]}
        />
      </MaxWidthWrapper>

      <DragCloseDrawer open={modalOpen} setOpen={setModalOpen}>
        <h2 className="mb-4 text-xl font-semibold" style={{ fontSize: "30px" }}>
          {modalContent.title}
        </h2>
        <div
          className="text-sm text-zinc-300 prose prose-invert"
          dangerouslySetInnerHTML={{ __html: modalContent.content }}
        />
      </DragCloseDrawer>
    </footer>
  );
};

const LogoColumn = ({ logoUrl, email }) => (
  <div className="col-span-6 md:col-span-4">
    {logoUrl ? (
      <img src={logoUrl} alt="Logo" className="h-10 w-auto mb-2" />
    ) : (
      <NavLogo />
    )}
    <span className="mt-2 block text-xs text-zinc-400">Contact: {email || "support@cyber.dev"}</span>
    <span className="mt-1 inline-block text-xs text-zinc-400">
      © Cyber — All rights reserved.
    </span>
  </div>
);

const GenericColumn = ({ title, links }) => (
  <div className="col-span-6 space-y-2 text-sm md:col-span-2">
    <span className="block text-zinc-50">{title}</span>
    {links.map((l) =>
      l.onClick ? (
        <button
          key={l.title}
          onClick={l.onClick}
          className="flex items-center gap-1.5 text-left text-zinc-400 transition-colors hover:text-zinc-200 hover:underline"
        >
          {l.Icon && <l.Icon />}
          {l.title}
        </button>
      ) : (
        <Link
          key={l.title}
          href={l.href}
          className="flex items-center gap-1.5 text-zinc-400 transition-colors hover:text-zinc-200 hover:underline"
        >
          {l.Icon && <l.Icon />}
          {l.title}
        </Link>
      )
    )}
  </div>
);
