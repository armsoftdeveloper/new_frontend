import { GradientGrid } from "./GradientGrid";
import { Beams } from "../utils/Beams";
import { Content } from "./Content";

export const Hero = ({setOpen , setDrawerContent}) => {
  return (
    <section className="relative overflow-hidden">
      <Content setOpen={setOpen} setDrawerContent={setDrawerContent} />
      <Beams />
      {/* <GradientGrid /> */}
    </section>
  );
};
