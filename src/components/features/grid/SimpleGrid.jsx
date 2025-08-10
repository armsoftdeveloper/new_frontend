import React, { useEffect, useState } from "react";

import { IoIosGitNetwork } from "react-icons/io";
import { BsHddNetworkFill } from "react-icons/bs";
import { FaVirus, FaEye } from "react-icons/fa";
import { GrSecure } from "react-icons/gr";
import { SiBroadcom } from "react-icons/si";
import { IoShieldCheckmark } from "react-icons/io5";
import { MdOutlineSettingsInputAntenna } from "react-icons/md";
import { AiOutlineAudit } from "react-icons/ai";


const icons = [
  IoIosGitNetwork,
  FaEye,
  BsHddNetworkFill,
  SiBroadcom,
  FaVirus,
  IoShieldCheckmark,
  GrSecure,
  MdOutlineSettingsInputAntenna,
  AiOutlineAudit
];

export const SimpleGrid = () => {
  const [features, setFeatures] = useState([]);

  useEffect(() => {
    const fetchFeatures = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;
        const res = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/features/`);
        const data = await res.json();
        setFeatures(data);
      } catch (err) {
        console.error("Failed to fetch features:", err);
      }
    };
  
    fetchFeatures();
  }, []);


  return (
    <div className="relative z-10 grid grid-cols-2 gap-9 px-3 md:grid-cols-3 md:gap-12 md:px-6">
      {features.map((feature, index) => {
        const Icon = icons[index % icons.length];
        return (
          <Item
            key={index}
            Icon={Icon}
            title={feature.title}
            subtitle={feature.desc}
          />
        );
      })}
    </div>
  );
};

const Item = ({ Icon, title, subtitle }) => (
  <div>
    <h4 className="mb-1.5 flex items-start text-lg font-medium md:text-xl">
      <Icon className="mr-1.5 h-[26px] w-[26px] text-blue-300" />
      {title}
    </h4>
    <p className="text-sm text-zinc-400 md:text-base">{subtitle}</p>
  </div>
);
