import React, { useState } from "react";
import { useRouter } from "next/router";
import { SplashButton } from "@/components/buttons/SplashButton";
import { BubbleButton } from "@/components/buttons/BubbleButton";
import { FiArrowLeft } from "react-icons/fi";
import { motion } from "framer-motion";

const ResetPassword = () => {
  const router = useRouter();
  const { uidb64, token } = router.query;

  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (password !== password2) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      const res = await fetch(
        `http://ec2-54-92-150-94.compute-1.amazonaws.com/api/users/reset-password-confirm/${uidb64}/${token}/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password }),
        }
      );

      const data = await res.json();

      if (res.ok) {
        setMessage("✅ Your password was updated successfully. We're redirecting you...");
        setTimeout(() => router.push("/signin"), 2500);
      } else {
        setError(data.error || data.detail || "Reset Error.");
      }
    } catch (err) {
      setError("Error , Please Try Letter.");
    }

    setLoading(false);
  };

  if (!uidb64 || !token) return <p className="text-white p-4">Неверная ссылка</p>;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950 py-20">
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
        transition={{ duration: 1.2, ease: "easeInOut" }}
        className="relative z-10 mx-auto w-full max-w-xl p-4"
      >
        <h1 className="text-2xl font-semibold text-white mb-6 text-center">
          Reset Your Password
        </h1>

        <form onSubmit={handleReset} className="space-y-4">
          <div>
            <label className="block text-zinc-400 mb-1">New Password</label>
            <input
              type="password"
              className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 placeholder-zinc-500 focus:ring-blue-700 focus:outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••"
              required
            />
          </div>
          <div>
            <label className="block text-zinc-400 mb-1">Repeat Password</label>
            <input
              type="password"
              className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 placeholder-zinc-500 focus:ring-blue-700 focus:outline-none"
              value={password2}
              onChange={(e) => setPassword2(e.target.value)}
              placeholder="••••••••••"
              required
            />
          </div>

          {error && <div className="text-red-500 text-sm">{error}</div>}
          {message && <div className="text-green-500 text-sm">{message}</div>}

          <SplashButton type="submit" className="w-full" disabled={loading}>
            {loading ? "Resetting..." : "Reset Password"}
          </SplashButton>
        </form>
      </motion.div>
    </div>
  );
};

export default ResetPassword;
