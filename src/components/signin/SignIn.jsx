import React, { useState } from "react";
import { CornerGrid } from "../utils/CornerGrid";
import { NavLogo } from "../navbar/NavLogo";
import Link from "next/link";
import { BubbleButton } from "../buttons/BubbleButton";
import { SplashButton } from "../buttons/SplashButton";
import { SiGithub, SiX } from "react-icons/si";
import { FaGoogle, FaMicrosoft } from "react-icons/fa";
import { FiArrowLeft } from "react-icons/fi";
import { useRouter } from "next/router";
import { motion } from "framer-motion";
import SpringModalDrawer from "../modals/SpringModalDrawer";

export const SignIn = () => {
  const router = useRouter();
  const [showForgotModal, setShowForgotModal] = useState(false);

  return (
    <div className="fixed inset-0 z-50 overflow-y-scroll bg-zinc-950 py-20">
      <BubbleButton
        onClick={() => router.push("/")}
        className="absolute left-4 top-6 text-sm"
      >
        <FiArrowLeft />
        Go back
      </BubbleButton>

      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.25, ease: "easeInOut" }}
        className="relative z-10 mx-auto w-full max-w-xl p-4"
      >
        <Heading />
        <SocialOptions />
        <Or />
        <UsernameForm setShowForgotModal={setShowForgotModal} />
        <Terms />
        <SpringModalDrawer
          isOpen={showForgotModal}
          setIsOpen={setShowForgotModal}
        />
      </motion.div>

      <CornerGrid />
    </div>
  );
};

const Heading = () => (
  <div>
    <NavLogo />
    <div className="mb-9 mt-6 space-y-1.5">
      <h1 className="text-2xl font-semibold">Sign in to your account</h1>
      <p className="text-zinc-400">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="text-blue-400">
          Create one.
        </Link>
      </p>
    </div>
  </div>
);

const SocialOptions = () => {
  const start = (provider) => {
    const clientUrl = process.env.NEXT_PUBLIC_CLIENT_URL || "http://localhost:3000";
    const redirectMap = {
      google: `${clientUrl}/oauth/google/callback`,
      github: `${clientUrl}/oauth/github/callback`,
      microsoft: `${clientUrl}/oauth/microsoft/callback`,
    };
    const redirect = redirectMap[provider];

    const state = Math.random().toString(36).slice(2);
    sessionStorage.setItem("oauth_state", state);

    const env = {
      google: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      github: process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID,
      microsoft: process.env.NEXT_PUBLIC_MICROSOFT_CLIENT_ID,
    };
    const cid = env[provider];
    if (!cid) {
      console.error(`Missing client id for ${provider}`);
      return;
    }

    let url = "";
    if (provider === "google") {
      const p = new URLSearchParams({
        client_id: cid,
        redirect_uri: redirect,
        response_type: "code",
        scope: "openid email profile",
        access_type: "offline",
        prompt: "consent",
        include_granted_scopes: "true",
        state,
      });
      url = `https://accounts.google.com/o/oauth2/v2/auth?${p.toString()}`;
    } else if (provider === "github") {
      const p = new URLSearchParams({
        client_id: cid,
        redirect_uri: redirect,
        scope: "read:user user:email",
        state,
      });
      url = `https://github.com/login/oauth/authorize?${p.toString()}`;
    } else if (provider === "microsoft") {
      const p = new URLSearchParams({
        client_id: cid,
        response_type: "code",
        redirect_uri: redirect,
        response_mode: "query",
        scope: "openid profile email User.Read",
        state,
      });
      url = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?${p.toString()}`;
    }

    window.location.assign(url);
  };

  return (
    <div>
      <div className="mb-3 flex gap-3">
        <BubbleButton className="flex w-full justify-center py-3">
          <SiX />
        </BubbleButton>

        <BubbleButton className="flex w-full justify-center py-3" onClick={() => start("github")}>
          <SiGithub className="mr-2" />
          GitHub
        </BubbleButton>
      </div>

      <BubbleButton className="flex w-full justify-center py-3" onClick={() => start("google")}>
        <FaGoogle className="mr-2" />
        Google
      </BubbleButton>

      <BubbleButton className="flex w-full justify-center py-3 mt-3" onClick={() => start("microsoft")}>
        <FaMicrosoft className="mr-2" />
        Microsoft
      </BubbleButton>
    </div>
  );
};


const Or = () => (
  <div className="my-6 flex items-center gap-3">
    <div className="h-[1px] w-full bg-zinc-700" />
    <span className="text-zinc-400">OR</span>
    <div className="h-[1px] w-full bg-zinc-700" />
  </div>
);

const UsernameForm = ({ setShowForgotModal }) => {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSignIn = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      const res = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/users/token/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("access", data.access);
        localStorage.setItem("refresh", data.refresh);
        router.push("/me");
      } else {
        setErrorMsg(data.detail || "Invalid credentials");
      }
    } catch (error) {
      setErrorMsg("Something went wrong. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSignIn}>
      <div className="mb-3">
        <label htmlFor="username-input" className="mb-1.5 block text-zinc-400">
          Username
        </label>
        <input
          id="username-input"
          type="text"
          placeholder="your_username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 placeholder-zinc-500 ring-1 ring-transparent transition-shadow focus:outline-0 focus:ring-blue-700"
        />
      </div>
      <div className="mb-6">
        <div className="mb-1.5 flex items-end justify-between">
          <label htmlFor="password-input" className="block text-zinc-400">
            Password
          </label>
          <button
            type="button"
            onClick={() => setShowForgotModal(true)}
            className="text-sm text-blue-400"
          >
            Forgot?
          </button>
        </div>
        <input
          id="password-input"
          type="password"
          placeholder="••••••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 placeholder-zinc-500 ring-1 ring-transparent transition-shadow focus:outline-0 focus:ring-blue-700"
        />
      </div>

      {errorMsg && (
        <div className="mb-3 text-sm text-red-500">{errorMsg}</div>
      )}

      <SplashButton type="submit" className="w-full">
        Sign in
      </SplashButton>
    </form>
  );
};

const Terms = () => (
  <p className="mt-9 text-xs text-zinc-400">
    By signing in, you agree to our{" "}
    <Link href="#" className="text-blue-400">
      Terms & Conditions
    </Link>{" "}
    and{" "}
    <Link href="#" className="text-blue-400">
      Privacy Policy.
    </Link>
  </p>
);
