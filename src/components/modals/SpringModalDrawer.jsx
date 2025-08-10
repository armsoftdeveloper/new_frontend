import { AnimatePresence, motion } from "framer-motion";
import { FiAlertCircle } from "react-icons/fi";
import { useState } from "react";
import DotExpandButton from "../buttons/DotExpandButton";

const SpringModalDrawer = ({ isOpen, setIsOpen }) => {
  const [email, setEmail] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const resetPassword = async () => {
    setIsLoading(true);
    setStatusMsg("");

    try {
      const res = await fetch("http://ec2-54-92-150-94.compute-1.amazonaws.com/api/users/password-reset/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        setStatusMsg("✅ Check your email for reset link!");
      } else {
        setStatusMsg(data.detail || "❌ Something went wrong.");
      }
    } catch (err) {
      setStatusMsg("❌ Server error. Try again later.");
    }

    setIsLoading(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsOpen(false)}
          className="bg-slate-900/20 backdrop-blur p-8 fixed inset-0 z-50 grid place-items-center overflow-y-scroll cursor-pointer"
        >
          <motion.div
            initial={{ scale: 0, rotate: "12.5deg" }}
            animate={{ scale: 1, rotate: "0deg" }}
            exit={{ scale: 0, rotate: "0deg" }}
            onClick={(e) => e.stopPropagation()}
            className="bg-black text-white p-6 rounded-lg w-full max-w-lg shadow-xl cursor-default relative overflow-hidden"
          >
            <FiAlertCircle className="text-white/10 rotate-12 text-[250px] absolute z-0 -top-24 -left-24" />
            <div className="relative z-10">
              <div className="bg-white w-16 h-16 mb-2 rounded-full text-3xl text-indigo-600 grid place-items-center mx-auto">
                <FiAlertCircle />
              </div>
              <h3 className="text-3xl font-bold text-center mb-2">
                Reset Your Password!
              </h3>
              <div className="flex items-end gap-4">
                <div className="flex-1">
                  <label htmlFor="email" className="mb-1.5 block text-zinc-400">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 placeholder-zinc-500 focus:outline-0 focus:ring-blue-700"
                  />
                </div>
                <div onClick={resetPassword}>
                  <DotExpandButton loading={isLoading} />
                </div>
              </div>

              {statusMsg && (
                <div className="mt-4 text-sm text-center text-zinc-300">
                  {statusMsg}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SpringModalDrawer;
