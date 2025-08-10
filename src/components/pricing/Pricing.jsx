import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DragCloseDrawer } from "../modals/DragCloseDrawer";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";

const SELECTED_STYLES = "text-black font-medium rounded-lg py-3 w-28 relative";
const DESELECTED_STYLES = "font-medium rounded-lg py-3 w-28 transition-colors relative";

const Pricing = () => {
  const [selected, setSelected] = useState("M");
  const [plans, setPlans] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;
        const response = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/users/plans/`);
        const data = await response.json();
        setPlans(data);
      } catch (error) {
        console.error("Error fetching plans:", error);
      }
    };
  
    fetchPlans();
  }, []);


  const handleOpenModal = (plan) => {
    const token = localStorage.getItem("accessToken");

    // if (!token) {
    //   window.location.href = "/signin";
    //   return;
    // }

    setSelectedPlan(plan);
    setModalOpen(true);
  };

  return (
    <section className="w-full text-white px-4 lg:px-8 py-12 lg:py-24 relative overflow-hidden">
      <Heading selected={selected} setSelected={setSelected} />
      <PriceCards plans={plans} selected={selected} handleOpenModal={handleOpenModal} />

      <AnimatePresence>
        {modalOpen && (
          <DragCloseDrawer open={modalOpen} setOpen={setModalOpen}>
            <PayPalScriptProvider
              options={{
                "client-id": "Acx0qeAum4egk3L5CJ14c91UvxMKkxdOvG7nShPgqQGN-pP_iG3KtEayr7cQIsZBMbVikqeN1k1l23TR",
                currency: "USD",
                intent: "capture",
              }}
            >
              <PayPalButtons
                style={{ layout: "vertical" }}
                createOrder={(data, actions) => {
                  return actions.order.create({
                    purchase_units: [
                      {
                        amount: {
                          value: (selected === "M"
                            ? selectedPlan?.monthly_price
                            : selectedPlan?.yearly_price
                          )?.toString()
                        },
                      },
                    ],
                  });
                }}
                onApprove={async (data, actions) => {
                  const details = await actions.order.capture();
                  alert("Thank you for your purchase, " + details.payer.name.given_name);
                }}
                onError={(err) => {
                  alert("Error: " + err);
                }}
              />
            </PayPalScriptProvider>
          </DragCloseDrawer>
        )}
      </AnimatePresence>

      <TopLeftCircle />
      <BottomRightCircle />
    </section>
  );
};

const PriceCards = ({ plans, selected, handleOpenModal }) => (
  <div className="flex flex-col lg:flex-row gap-8 lg:gap-4 w-full max-w-6xl mx-auto relative z-10">
    {plans.map((plan, index) => {
      const isMonthly = selected === "M";
      const price = isMonthly ? plan.monthly_price : plan.yearly_price;
      const attempts = isMonthly ? plan.monthly_attempts_limit : plan.yearly_attempts_limit;
      const features = isMonthly ? plan.monthly_features : plan.yearly_features;

      return (
        <div key={plan.id} className="w-full p-6 border-[1px] border-slate-300 rounded-xl text-white">
          <p className="text-2xl font-bold mb-2">{plan.name}</p>
          <p className="text-lg mb-6">{plan.description}</p>

          <div className="overflow-hidden mb-8 h-[80px]">
            <AnimatePresence mode="wait">
              <motion.p
                key={selected}
                initial={{ y: -40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 40, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="text-6xl font-bold"
              >
                ${price}
                <span className="font-normal text-xl">
                  {isMonthly ? "/month" : "/year"}
                </span>
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="overflow-hidden mb-4 h-auto min-h-[60px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected}
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="space-y-2"
              >
                <div className="flex items-center gap-2">
                  <svg width="20" height="15" viewBox="0 0 20 15" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                    <path
                      d="M6.35588 11.8345L1.61455 7.17002L0 8.7472L6.35588 15L20 1.57718L18.3968 0L6.35588 11.8345Z"
                      fill="white"
                    />
                  </svg>
                  <span className="text-base">{attempts} requests/month</span>
                </div>

                {features?.split("\n").filter(Boolean).map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <svg width="20" height="15" viewBox="0 0 20 15" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                      <path
                        d="M6.35588 11.8345L1.61455 7.17002L0 8.7472L6.35588 15L20 1.57718L18.3968 0L6.35588 11.8345Z"
                        fill="white"
                      />
                    </svg>
                    <span className="text-base">{feature}</span>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          <motion.button
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            className={index === 1
              ? "w-full py-4 mt-8 font-semibold bg-indigo-500 text-white rounded-lg uppercase"
              : "w-full py-4 mt-8 font-semibold text-white rounded-lg uppercase bg-black"
            }
            onClick={() => handleOpenModal(plan)}
          >
            Sign up {plan.name}
          </motion.button>
        </div>
      );
    })}
  </div>
);

const Heading = ({ selected, setSelected }) => (
  <div className="mb-12 lg:mb-24 relative z-10">
    <h3 className="font-semibold text-5xl lg:text-7xl text-center mb-6">Pricing plans</h3>
    <p className="text-center mx-auto max-w-lg mb-8">
      Lorem ipsum dolor sit amet consectetur. Pulvinar eu rhoncus tincidunt eget mattis netus ridiculus.
    </p>
    <div className="flex items-center justify-center gap-3">
      <button onClick={() => setSelected("M")} className={selected === "M" ? SELECTED_STYLES : DESELECTED_STYLES}>
        Monthly
        {selected === "M" && <BackgroundShift />}
      </button>
      <div className="relative">
        <button onClick={() => setSelected("A")} className={selected === "A" ? SELECTED_STYLES : DESELECTED_STYLES}>
          Annual
          {selected === "A" && <BackgroundShift />}
        </button>
        <CTAArrow />
      </div>
    </div>
  </div>
);

const BackgroundShift = () => (
  <motion.span layoutId="bg-shift" className="absolute inset-0 bg-white rounded-lg -z-10" />
);

const CTAArrow = () => (
  <div className="absolute -right-[100px] top-2 sm:top-0">
    <motion.svg
      width="95"
      height="62"
      viewBox="0 0 95 62"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="scale-50 sm:scale-75"
      initial={{ scale: 0.7, rotate: 5 }}
      animate={{ scale: 0.75, rotate: 0 }}
      transition={{
        repeat: Infinity,
        repeatType: "mirror",
        duration: 1,
        ease: "easeOut",
      }}
    >
      <path d="M14.7705 15.8619C33.2146 15.2843 72.0772 22.1597 79.9754 54.2825" stroke="#7D7BE5" strokeWidth="3" />
      <path
        d="M17.7987 7.81217C18.0393 11.5987 16.4421 15.8467 15.5055 19.282C15.2179 20.3369 14.9203 21.3791 14.5871 22.4078C14.4728 22.7608 14.074 22.8153 13.9187 23.136C13.5641 23.8683 12.0906 22.7958 11.7114 22.5416C8.63713 20.4812 5.49156 18.3863 2.58664 15.9321C1.05261 14.6361 2.32549 14.1125 3.42136 13.0646C4.37585 12.152 5.13317 11.3811 6.22467 10.7447C8.97946 9.13838 12.7454 8.32946 15.8379 8.01289"
        stroke="#7D7BE5"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </motion.svg>
    <span className="block text-xs w-fit bg-indigo-500 text-white shadow px-1.5 py-0.5 rounded -mt-1 ml-8 -rotate-2 font-light italic">
      Save $$$
    </span>
  </div>
);

const TopLeftCircle = () => (
  <motion.div
    initial={{ rotate: "0deg" }}
    animate={{ rotate: "360deg" }}
    transition={{ duration: 100, ease: "linear", repeat: Infinity }}
    className="w-[450px] h-[450px] rounded-full border-2 border-slate-500 border-dotted absolute z-0 -left-[250px] -top-[200px]"
  />
);

const BottomRightCircle = () => (
  <motion.div
    initial={{ rotate: "0deg" }}
    animate={{ rotate: "-360deg" }}
    transition={{ duration: 100, ease: "linear", repeat: Infinity }}
    className="w-[450px] h-[450px] rounded-full border-2 border-slate-500 border-dotted absolute z-0 -right-[250px] -bottom-[200px]"
  />
);

export default Pricing;
