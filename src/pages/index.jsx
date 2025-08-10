import { CTA } from "@/components/cta/CTA";
import { Customers } from "@/components/customers/Customers";
import Carousel from "@/components/features/carousel/Carousel";
import { CodeDemo } from "@/components/features/code/CodeDemo";
import { FeatureGrid } from "@/components/features/grid/FeatureGrid";
import { Stats } from "@/components/features/stats/Stats";
import { Footer } from "@/components/footer/Footer";
import { Hero } from "@/components/hero/Hero";
import { Logos } from "@/components/logos/Logos";
import Pricing from "@/components/pricing/Pricing";
import { Barlow } from "next/font/google";
import { useEffect, useState } from "react";
import { DragCloseDrawer } from "@/components/modals/DragCloseDrawer";
import BarLoaderBlock from "@/components/loaders/BarLoaderBlock";
import { motion, AnimatePresence } from "framer-motion";
import TeamServices from "./team-service/team-service";

const barlowFont = Barlow({
  subsets: ["latin"],
  style: ["italic", "normal"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export default function Home() {
  const [open, setOpen] = useState(false);
  const [drawerContent, setDrawerContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsLoading(false);
    }, 5000); // 5 seconds

    return () => clearTimeout(timeout);
  }, []);

  return (
    <main className={barlowFont.className}>
      <AnimatePresence mode="wait">
        <motion.div
            key="content"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Hero setOpen={setOpen} setDrawerContent={setDrawerContent} />
            <Logos />
            <FeatureGrid />
            <CodeDemo />
            <Carousel />
            <Customers />
            <Stats />
            <TeamServices/>
            <Pricing />
            <CTA />
            <Footer />
            <DragCloseDrawer open={open} setOpen={setOpen}>
              <div className="mx-auto max-w-2xl text-neutral-300 whitespace-pre-line">
                {drawerContent}
              </div>
            </DragCloseDrawer>
          </motion.div>
        {/* {isLoading ? (
          <motion.div
            key="loader"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <BarLoaderBlock />
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Hero setOpen={setOpen} setDrawerContent={setDrawerContent} />
            <Logos />
            <FeatureGrid />
            <CodeDemo />
            <Carousel />
            <Customers />
            <Stats />
            <Pricing />
            <CTA />
            <Footer />
            <DragCloseDrawer open={open} setOpen={setOpen}>
              <div className="mx-auto max-w-2xl text-neutral-300 whitespace-pre-line">
                {drawerContent}
              </div>
            </DragCloseDrawer>
          </motion.div>
        )} */}
      </AnimatePresence>
    </main>
  );
}



// import { useEffect, useState } from "react";
// import { CTA } from "@/components/cta/CTA";
// import { Customers } from "@/components/customers/Customers";
// import Carousel from "@/components/features/carousel/Carousel";
// import { CodeDemo } from "@/components/features/code/CodeDemo";
// import { FeatureGrid } from "@/components/features/grid/FeatureGrid";
// import { Stats } from "@/components/features/stats/Stats";
// import { Footer } from "@/components/footer/Footer";
// import { Hero } from "@/components/hero/Hero";
// import { Logos } from "@/components/logos/Logos";
// import Pricing from "@/components/pricing/Pricing";
// import { DragCloseDrawer } from "@/components/modals/DragCloseDrawer";
// import BarLoaderBlock from "@/components/loaders/BarLoaderBlock";
// import { motion, AnimatePresence } from "framer-motion";
// import { Barlow } from "next/font/google";

// const barlowFont = Barlow({
//   subsets: ["latin"],
//   style: ["italic", "normal"],
//   weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
// });

// export default function Home() {
//   const [open, setOpen] = useState(false);
//   const [drawerContent, setDrawerContent] = useState("");
//   const [isLoading, setIsLoading] = useState(true);

//   useEffect(() => {
//     const alreadyLoaded = sessionStorage.getItem("homeLoaderShown");

//     if (alreadyLoaded) {
//       setIsLoading(false);
//     } else {
//       const timeout = setTimeout(() => {
//         setIsLoading(false);
//         sessionStorage.setItem("homeLoaderShown", "true");
//       }, 5000); // 5 seconds

//       return () => clearTimeout(timeout);
//     }
//   }, []);

//   return (
//     <main className={barlowFont.className}>
//       <AnimatePresence mode="wait">
//         {isLoading ? (
//           <motion.div
//             key="loader"
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//           >
//             <BarLoaderBlock />
//           </motion.div>
//         ) : (
//           <motion.div
//             key="content"
//             initial={{ y: 100, opacity: 0 }}
//             animate={{ y: 0, opacity: 1 }}
//             exit={{ opacity: 0 }}
//             transition={{ duration: 0.6 }}
//           >
//             <Hero setOpen={setOpen} setDrawerContent={setDrawerContent} />
//             <Logos />
//             <FeatureGrid />
//             <CodeDemo />
//             <Carousel />
//             <Customers />
//             <Stats />
//             <Pricing />
//             <CTA />
//             <Footer />
//             <DragCloseDrawer open={open} setOpen={setOpen}>
//               <div className="mx-auto max-w-2xl text-neutral-300 whitespace-pre-line">
//                 {drawerContent}
//               </div>
//             </DragCloseDrawer>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </main>
//   );
// }
