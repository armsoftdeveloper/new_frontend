import { useEffect } from "react";
import { useRouter } from "next/router";

export default function AccountActivated() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push("/signin");
    }, 4000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-zinc-950 text-white p-4">
      <h1 className="text-3xl font-semibold mb-3">Account activated!</h1>
      <p className="text-zinc-400">You can now log in.</p>
      <p className="text-zinc-500 mt-4 text-sm">Redirecting to login...</p>
    </div>
  );
}
