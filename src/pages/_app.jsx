import { useRouter } from "next/router";
import { NavBar } from "@/components/navbar/NavBar";
import "@/styles/globals.css";

export default function App({ Component, pageProps }) {
  const router = useRouter();

  const hideNav = router.pathname.endsWith("/me");

  return (
    <>
      {!hideNav && <NavBar />}
      <Component {...pageProps} />
    </>
  );
}
