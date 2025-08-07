import React from "react";
import { FiArrowRight } from "react-icons/fi";

const DotExpandButton = () => {
  return (
    <section className="grid place-content-center">
      <button className="group flex h-10 items-center gap-2 rounded-full bg-neutral-200 pl-3 pr-4 transition-all duration-300 ease-in-out hover:bg-black hover:pl-2 hover:text-white active:bg-neutral-700">
        <span className="rounded-full bg-black p-1 text-sm transition-colors duration-300 group-hover:bg-white">
          <FiArrowRight className="-translate-x-[200%] text-[0px] transition-all duration-300 group-hover:translate-x-0 group-hover:text-lg group-hover:text-black group-active:-rotate-45" />
        </span>
        <span className="text-black transition-colors duration-300 hover:text-white">Sent</span>      </button>
    </section>
  );
};

export default DotExpandButton;