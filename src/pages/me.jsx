import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiAlertCircle } from "react-icons/fi";

import {
  FiChevronDown,
  FiChevronsRight,
  FiDollarSign,
  FiHome,
  FiMonitor,
  FiLogOut,
  FiMoon,
  FiSun,
} from "react-icons/fi";
import { useRouter } from "next/router";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import Link from "next/link";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const SpringModalDrawer = ({ isOpen, setIsOpen, message }) => (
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
            <h3 className="text-2xl font-bold text-center mb-2">Notification</h3>
            <div className="text-center text-zinc-300 text-sm mt-2 whitespace-pre-line">
              {message}
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="mt-6 px-4 py-2 bg-indigo-600 text-white rounded text-sm block mx-auto"
            >
              OK
            </button>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);


const MePage = () => {
  const [open, setOpen] = useState(true);
  const [selected, setSelected] = useState("Dashboard");
  const [userData, setUserData] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [scanHistory, setScanHistory] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const router = useRouter();
  const [newPassword, setNewPassword] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMsg, setModalMsg] = useState("");
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  
  useEffect(() => {
    const theme = localStorage.getItem("theme");
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
      setDarkMode(true);
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = !darkMode ? "dark" : "light";
    setDarkMode(!darkMode);
    localStorage.setItem("theme", newTheme);
    document.documentElement.classList.toggle("dark", !darkMode);
  };

  const logout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    router.push("/signin");
  };

  const tryRefreshToken = async () => {
    const refreshToken = localStorage.getItem("refresh");
    if (!refreshToken) return logout();

    const res = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/users/token/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh: refreshToken }),
    });

    if (res.ok) {
      const data = await res.json();
      localStorage.setItem("access", data.access);
      return data.access;
    } else {
      logout();
    }
  };

  const fetchData = async () => {
    let accessToken = localStorage.getItem("access");
    if (!accessToken) return logout();

    const fetchWithAuth = async (url) => {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.status === 401) {
        accessToken = await tryRefreshToken();
        if (!accessToken) return null;
        return await fetchWithAuth(url);
      }
      return res.ok ? await res.json() : null;
    };

    const user = await fetchWithAuth(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/users/me/`);
    const sub = await fetchWithAuth(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/users/subscription/`);
    const scans = await fetchWithAuth(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/users/scans/`);

    setUserData(user);
    setSubscription(sub);
    setScanHistory(scans || []);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const scanStats = () => {
    const counts = {};
    scanHistory.forEach((scan) => {
      counts[scan.scanner] = (counts[scan.scanner] || 0) + 1;
    });
    return {
      labels: Object.keys(counts),
      datasets: [
        {
          label: "Usage Count",
          data: Object.values(counts),
          backgroundColor: "#6366f1",
        },
      ],
    };
  };

  const handlePlanChange = async (plan) => {
    const accessToken = localStorage.getItem("access");
    const res = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/change-plan/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ plan }),
    });
    if (res.ok) fetchData();
  };

  return (
    <div className="flex bg-indigo-50 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 min-h-screen">
      <Sidebar open={open} setOpen={setOpen} selected={selected} setSelected={setSelected} userData={userData} logout={logout} toggleTheme={toggleTheme} darkMode={darkMode} />
      <main className="p-10 w-full">
        {errorMsg && <div className="text-red-500">{errorMsg}</div>}
        {!userData ? (
          <div>Loading...</div>
        ) : (
          <div className="space-y-6">
            <h1 className="text-3xl font-sans">👤 Welcome, {userData.username}</h1>

      {selected === "Dashboard" && (
        <>
        {scanHistory.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <div className="bg-white dark:bg-zinc-800 p-4 rounded shadow h-[250px]">
            <h2 className="text-xl font-semibold mb-2">📊 Usage Analytics</h2>
            <Bar
              data={scanStats()}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  y: { beginAtZero: true, ticks: { stepSize: 1 } },
                },
              }}
              height={200}
            />
          </div>
          <div className="bg-white dark:bg-zinc-800 p-4 rounded shadow h-[250px]">
            <h2 className="text-xl font-semibold mb-2">🕒 Login Activity</h2>
            <Doughnut
              data={{
                labels: ["Since Joined", "Since Last Login"],
                datasets: [
                  {
                    data: [
                      new Date(userData.last_login).getTime() - new Date(userData.date_joined).getTime(),
                      Date.now() - new Date(userData.last_login).getTime(),
                    ],
                    backgroundColor: ["#4f46e5", "#a5b4fc"],
                    borderWidth: 1,
                  },
                ],
              }}
              options={{
                plugins: {
                  legend: {
                    position: "bottom",
                    labels: {
                      color: darkMode ? "#f3f4f6" : "#4b5563",
                      font: { size: 12 },
                    },
                  },
                },
                cutout: "60%",
                responsive: true,
                maintainAspectRatio: false,
              }}
              height={200}
            />
          </div>
        </div>
      )}

    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-zinc-500 mb-1">Username</label>
          <input
            type="text"
            value={userData.username}
            onChange={(e) =>
              setUserData({ ...userData, username: e.target.value })
            }
            className="w-full px-3 py-2 rounded border dark:border-zinc-700 bg-white dark:bg-zinc-800"
          />
        </div>
        <div>
          <label className="block text-sm text-zinc-500 mb-1">Email</label>
          <input
            type="email"
            value={userData.email}
            onChange={(e) =>
              setUserData({ ...userData, email: e.target.value })
            }
            className="w-full px-3 py-2 rounded border dark:border-zinc-700 bg-white dark:bg-zinc-800"
          />
        </div>
      </div>
      <button
        onClick={async () => {
          const token = localStorage.getItem("access");
          const res = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/users/me/`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              username: userData.username,
              email: userData.email,
            }),
          });
          if (res.ok) {
            setModalMsg("✅ Profile updated.");
          } else {
            setModalMsg("❌ Failed to update profile.");
          }
          setModalOpen(true);
        }}
        className="px-4 py-2 bg-indigo-500 text-white rounded text-sm"
      >
        Save Changes
      </button>
    </div>

    <div className="mt-6">
      
      <label className="block text-sm text-zinc-500 mb-1">Change Password</label>
      <div className="flex flex-col md:flex-row gap-2">
          <input
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-3 py-2 rounded border dark:border-zinc-700 bg-white dark:bg-zinc-800"
          />
          <button
            className="px-4 py-2 bg-indigo-500 text-white rounded text-sm"
            onClick={async () => {
              const token = localStorage.getItem("access");
              const res = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/users/change-password/`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ password: newPassword }),
              });
              if (res.ok) {
                setModalMsg("✅ Password updated.");
                setModalOpen(true);
              } else {
                setModalMsg("❌ Failed to update password.");
                setModalOpen(true);
              }
            }}
          >
            Update Password
          </button>
                </div>
              </div>
            </>
          )}

            {selected === "Subscription" && subscription && (
              <div>
                <h2 className="text-2xl">📦 Subscription</h2>
                <div className="text-lg space-y-1 mt-2">
                  <p><strong>Plan:</strong> {subscription.plan_name}</p>
                  <p><strong>Ends:</strong> {new Date(subscription.end_date).toLocaleDateString()}</p>
                  <p><strong>Status:</strong> {subscription.status}</p>
                  <p><strong>Attempts left:</strong> {subscription.attempts_left}</p>
                </div>
                <div className="mt-4 space-x-2">
                  {["free", "pro", "enterprise"].map((plan) => (
                    <button key={plan} onClick={() => handlePlanChange(plan)} className="px-3 py-1 bg-indigo-500 text-white rounded capitalize">
                      {plan}
                    </button>
                  ))}
                </div>
              </div>
            )}

          {selected === "Scan History" && (
            <div>
              <h2 className="text-xl mb-4">🧪 Scan History</h2>
              <ul className="space-y-4">
                {scanHistory.map((scan) => (
                  <li key={scan.id} className="p-4 border rounded bg-white dark:bg-zinc-800 text-sm">
                    <div className="flex justify-between items-center mb-2">
                      <div>
                        <p className="font-medium">{scan.scanner}</p>
                        <p className="text-xs text-zinc-500">
                          {new Date(scan.created_at).toLocaleString()}
                        </p>
                      </div>
                      <button
                        className="text-blue-500 text-xs"
                        onClick={() => {
                          const blob = new Blob([scan.output], { type: "text/plain" });
                          const url = URL.createObjectURL(blob);
                          const link = document.createElement("a");
                          link.href = url;
                          link.download = `scan-${scan.id}.txt`;
                          link.click();
                        }}
                      >
                        Download
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap text-xs bg-zinc-900 text-white p-2 rounded max-h-64 overflow-auto">
                      {scan.output}
                    </pre>
                  </li>
                ))}
              </ul>
            </div>
          )}

          </div>
        )}
        <SpringModalDrawer
  isOpen={modalOpen}
  setIsOpen={setModalOpen}
  message={modalMsg}
/>
      </main>
    </div>
  );
};

const Sidebar = ({ open, setOpen, selected, setSelected, userData, logout, toggleTheme, darkMode }) => (
  <motion.nav
    layout
    className="sticky top-0 h-screen shrink-0 border-r border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-2"
    style={{ width: open ? "225px" : "fit-content" }}
  >
    <div className="mb-3 border-b border-slate-300 dark:border-zinc-700 pb-3">
      <div className="flex items-center justify-between hover:bg-slate-100 dark:hover:bg-zinc-800 p-1 rounded-md cursor-pointer">
        <div className="flex items-center gap-2">
          <Logo />
          {open && (
            <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <span className="block text-xs font-semibold">
                {userData?.username || "Loading..."}
              </span>
              <span className="block text-xs text-slate-500 dark:text-slate-400">User Panel</span>
            </motion.div>
          )}
        </div>
        {open && <FiChevronDown className="mr-2" />}
      </div>
    </div>

    <div className="space-y-1">
      <Option Icon={FiHome} title="Dashboard" selected={selected} setSelected={setSelected} open={open} />
      <Option Icon={FiMonitor} title="Scan History" selected={selected} setSelected={setSelected} open={open} />
      <Option Icon={FiDollarSign} title="Subscription" selected={selected} setSelected={setSelected} open={open} />
      {/* <Link href="/" target="_blank"><Option Icon={FiMonitor} title="Open Web App" selected={selected} setSelected={setSelected} open={open} onClick={logout} /></Link> */}
      <Option Icon={FiLogOut} title="Logout" selected={selected} setSelected={setSelected} open={open} onClick={logout} />
    </div>
    <motion.button
      layout
      onClick={() => setOpen((prev) => !prev)}
      className="absolute bottom-0 left-0 right-0 border-t border-slate-300 dark:border-zinc-700 transition-colors hover:bg-slate-100 dark:hover:bg-zinc-800"
    >
      <div className="flex items-center p-2">
        <motion.div layout className="grid size-10 place-content-center text-lg">
          <FiChevronsRight className={`transition-transform ${open && "rotate-180"}`} />
        </motion.div>
        {open && (
          <motion.span layout className="text-xs font-medium">
            Hide
          </motion.span>
        )}
      </div>
    </motion.button>
  </motion.nav>
);

const Option = ({ Icon, title, selected, setSelected, open, onClick }) => (
  <motion.button
    layout
    onClick={() => {
      setSelected(title);
      if (onClick) onClick();
    }}
    className={`relative flex h-10 w-full items-center rounded-md transition-colors ${
      selected === title ? "bg-indigo-100 dark:bg-zinc-700 text-indigo-800 dark:text-white" : "text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-zinc-800"
    }`}
  >
    <motion.div layout className="grid h-full w-10 place-content-center text-lg">
      <Icon />
    </motion.div>
    {open && (
      <motion.span layout className="text-xs font-medium">
        {title}
      </motion.span>
    )}
  </motion.button>
);

const Logo = () => (
  <motion.div layout className="grid size-10 shrink-0 place-content-center rounded-md bg-indigo-600">
    <svg width="24" height="auto" viewBox="0 0 50 39" fill="none" xmlns="http://www.w3.org/2000/svg" className="fill-slate-50">
      <path d="M16.4992 2H37.5808L22.0816 24.9729H1L16.4992 2Z" />
      <path d="M17.4224 27.102L11.4192 36H33.5008L49 13.0271H32.7024L23.2064 27.102H17.4224Z" />
    </svg>
  </motion.div>
);

export default MePage;
