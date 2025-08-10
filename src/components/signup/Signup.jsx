import React, { useState, useEffect } from "react";
import { CornerGrid } from "../utils/CornerGrid";
import { NavLogo } from "../navbar/NavLogo";
import Link from "next/link";
import { BubbleButton } from "../buttons/BubbleButton";
import { SplashButton } from "../buttons/SplashButton";
import { FiArrowLeft } from "react-icons/fi";
import { useRouter } from "next/router";
import { motion } from "framer-motion";

// ======= Regex =======
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;
const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/;

export const SignUp = () => {
  const router = useRouter();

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
        <UsernameForm />
        <Terms />
      </motion.div>

      <CornerGrid />
    </div>
  );
};

const Heading = () => (
  <div>
    <NavLogo />
    <div className="mb-9 mt-6 space-y-1.5">
      <h1 className="text-2xl font-semibold">Create an account</h1>
      <p className="text-zinc-400">
        Already have one?{" "}
        <Link href="/signin" className="text-blue-400">
          Sign in.
        </Link>
      </p>
    </div>
  </div>
);

const UsernameForm = () => {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    validateFields(); // live validation on change
  }, [username, email, password, repeatPassword]);

  const validateFields = () => {
    const newErrors = {};
    if (!USERNAME_REGEX.test(username)) {
      newErrors.username =
        "Username must be 3–20 characters: letters, numbers, underscore.";
    }
    if (!EMAIL_REGEX.test(email)) {
      newErrors.email = "Enter a valid email address.";
    }
    if (!PASSWORD_REGEX.test(password)) {
      newErrors.password =
        "Password must be at least 8 chars, with one uppercase and one number.";
    }
    if (password !== repeatPassword) {
      newErrors.repeatPassword = "Passwords do not match.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setServerError("");
  
    if (!validateFields()) return;
  
    try {
      setSubmitting(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    
      const res = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/users/register/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          email,
          password,
          password2: repeatPassword,
        }),
      });
    
      const data = await res.json();
    
      if (res.ok) {
        router.push("/confirm-email-sent");
      } else {
        if (data.email) {
          setServerError(data.email[0]);
        } else if (data.username) {
          setServerError(data.username[0]);
        } else if (data.non_field_errors) {
          setServerError(data.non_field_errors[0]);
        } else {
          setServerError(data.detail || "Registration failed.");
        }
      }
    } catch (error) {
      setServerError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };


  return (
    <form onSubmit={handleSignUp}>
      {/* Username */}
      <div className="mb-3">
        <label htmlFor="username" className="mb-1.5 block text-zinc-400">
          Username
        </label>
        <input
          id="username"
          type="text"
          placeholder="your_username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className={`w-full rounded-md border ${
            errors.username ? "" : "border-zinc-700"
          } bg-zinc-900 px-3 py-2 placeholder-zinc-500 focus:outline-0 focus:ring-blue-700`}
        />
        {errors.username && (
          <p className="mt-1 text-sm text-white-500">{errors.username}</p>
        )}
      </div>

      {/* Email */}
      <div className="mb-3">
        <label htmlFor="email" className="mb-1.5 block text-zinc-400">
          Email
        </label>
        <input
          id="email"
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`w-full rounded-md border ${
            errors.email ? "border-red-500" : "border-zinc-700"
          } bg-zinc-900 px-3 py-2 placeholder-zinc-500 focus:outline-0 focus:ring-blue-700`}
        />
        {errors.email && (
          <p className="mt-1 text-sm text-white-500">{errors.email}</p>
        )}
      </div>

      {/* Password */}
      <div className="mb-3">
        <label htmlFor="password" className="mb-1.5 block text-zinc-400">
          Password
        </label>
        <input
          id="password"
          type="password"
          placeholder="••••••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={`w-full rounded-md border ${
            errors.password ? "border-red-500" : "border-zinc-700"
          } bg-zinc-900 px-3 py-2 placeholder-zinc-500 focus:outline-0 focus:ring-blue-700`}
        />
        {errors.password && (
          <p className="mt-1 text-sm text-white-500">{errors.password}</p>
        )}
      </div>

      {/* Repeat Password */}
      <div className="mb-6">
        <label htmlFor="repeat-password" className="mb-1.5 block text-zinc-400">
          Repeat Password
        </label>
        <input
          id="repeat-password"
          type="password"
          placeholder="••••••••••••"
          value={repeatPassword}
          onChange={(e) => setRepeatPassword(e.target.value)}
          className={`w-full rounded-md border ${
            errors.repeatPassword ? "border-red-500" : "border-zinc-700"
          } bg-zinc-900 px-3 py-2 placeholder-zinc-500 focus:outline-0 focus:ring-blue-700`}
        />
        {errors.repeatPassword && (
          <p className="mt-1 text-sm text-red-500">{errors.repeatPassword}</p>
        )}
      </div>

      {/* Server Error */}
      {serverError && (
        <div className="mb-3 text-sm text-red-500">{serverError}</div>
      )}

      <SplashButton
        type="submit"
        className="w-full"
        disabled={Object.keys(errors).length > 0 || submitting}
      >
        {submitting ? "Creating..." : "Create Account"}
      </SplashButton>
    </form>
  );
};

const Terms = () => (
  <p className="mt-9 text-xs text-zinc-400">
    By signing up, you agree to our{" "}
    <Link href="#" className="text-blue-400">
      Terms & Conditions
    </Link>{" "}
    and{" "}
    <Link href="#" className="text-blue-400">
      Privacy Policy.
    </Link>
  </p>
);
