import { useRouter } from "next/router";
import { SplashButton } from "@/components/buttons/SplashButton";

export default function ConfirmEmailSent() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
      <div className="max-w-md text-center space-y-6">
        <h1 className="text-2xl font-semibold">📬 Email sent</h1>
        <p className="text-zinc-400">
          We've sent you an email with an activation link. Please check your inbox and confirm your account.
        </p>
        <SplashButton onClick={() => router.push("/")}>
          Back to Home
        </SplashButton>
      </div>
    </div>
  );
}
