import React, { useEffect, useState } from "react";
import { SplashButton } from "../buttons/SplashButton";
import { GhostButton } from "../buttons/GhostButton";
import { useRouter } from "next/router";

export const NavCTAs = () => {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = typeof window !== "undefined" && localStorage.getItem("access");
    setIsAuthenticated(!!token);
  }, []);

  return (
    <div className="flex items-center gap-2">
      {isAuthenticated ? (
        <SplashButton
          onClick={() => router.push("/me")}
          className="px-4 py-1 text-base text-zinc-100"
        >
          Profile
        </SplashButton>
      ) : (
        <>
          <GhostButton
            onClick={() => router.push("/signup")}
            className="rounded-md px-4 py-1 text-base"
          >
            Sign up
          </GhostButton>
          <SplashButton
            onClick={() => router.push("/signin")}
            className="px-4 py-1 text-base text-zinc-100"
          >
            Sign in
          </SplashButton>
        </>
      )}
    </div>
  );
};
