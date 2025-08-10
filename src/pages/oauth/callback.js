import { useRouter } from "next/router";
import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function OAuthCallback() {
  const router = useRouter();
  const [msg, setMsg] = useState("Processing...");

  useEffect(() => {
    if (!router.isReady) return;

    const run = async () => {
      const { code, provider, state } = router.query || {};
      if (!code || !provider) {
        setMsg("Missing authorization code or provider.");
        return;
      }

      try {
        const redirect_uri = `http://localhost:3000/oauth/callback?provider=${provider}`;

        const res = await fetch(`${API_URL}/api/users/${provider}/login/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, redirect_uri }),
        });

        if (!res.ok) {
          const text = await res.text();
          setMsg(`Social login failed: ${text}`);
          return;
        }

        const data = await res.json();
        if (data.access && data.refresh) {
          localStorage.setItem("access", data.access);
          localStorage.setItem("refresh", data.refresh);
          setMsg("Success! Redirecting...");
          router.replace("/me");
        } else {
          setMsg("Unexpected response from server.");
        }
      } catch (e) {
        console.error(e);
        setMsg("Network or server error during social login.");
      }
    };

    run();
  }, [router.isReady, router.query]);

  return (
    <div className="p-8">
      <p>{msg}</p>
    </div>
  );
}
