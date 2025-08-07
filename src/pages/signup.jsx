import { SignIn } from "@/components/signin/SignIn";
import { SignUp } from "@/components/signup/Signup";
import { Barlow } from "next/font/google";

const barlowFont = Barlow({
  subsets: ["latin"],
  style: ["italic", "normal"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export default function signIn() {
  return (
    <main className={barlowFont.className}>
      <SignUp />
    </main>
  );
}
