// ToolPage.jsx
import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import SearchIcon from "@mui/icons-material/Search";
import BlurText from "@/components/texts/BlurText";  // если это default export
import { ScanLoader } from "@/components/loaders/ScanLoader";
import DownloadButton from "@/components/buttons/DownloadButton";  // если это default export
import { DrawCircleText } from "@/components/texts/DrawCircleText";  // если это named export
import Pricing from "@/components/pricing/Pricing";  // если это default export

const MAX_GUEST_ATTEMPTS = 100;
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

const isValidUrlOrIp = (input) => {
  const pattern = /^(https?:\/\/)?((([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,})|((\d{1,3}\.){3}\d{1,3}))(:\d{1,5})?(\/[^\s]*)?$/;
  return pattern.test(input.trim());
};

export default function ToolPage() {
  const router = useRouter();
  const { slug } = router.query;

  const [toolData, setToolData] = useState(null);
  const [loadingTool, setLoadingTool] = useState(true);
  const [toolError, setToolError] = useState(null);
  const [command, setCommand] = useState("");
  const [loading, setLoading] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [attemptsLeft, setAttemptsLeft] = useState(MAX_GUEST_ATTEMPTS);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [hasScanned, setHasScanned] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!slug) return;
    let isMounted = true;
    setLoadingTool(true);
    setToolError(null);

    fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/tool/${slug}/`)
      .then(res => res.ok ? res.json() : res.text().then(text => { throw new Error(text); }))
      .then(data => isMounted && setToolData(data))
      .catch(err => isMounted && setToolError(err.message))
      .finally(() => isMounted && setLoadingTool(false));

    return () => { isMounted = false };
  }, [slug]);

  useEffect(() => {
    setCommand("");
    setHasScanned(false);
    setScanResult(null);

    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("scan_history");
      setHistory(saved ? JSON.parse(saved) : []);
    }
  }, [slug]);

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("access"));
  }, []);

  useEffect(() => {
    if (!isLoggedIn) {
      const attempts = localStorage.getItem("guest_attempts");
      const parsed = attempts ? Number(attempts) : MAX_GUEST_ATTEMPTS;
      setAttemptsLeft(parsed);
      localStorage.setItem("guest_attempts", parsed);
    }
  }, [isLoggedIn]);

  const stripAnsi = (str) => str.replace(/\x1B\[[0-9;]*m/g, "");

  const saveHistory = (command, result) => {
    const newEntry = { command, result, date: new Date().toISOString() };
    const newHistory = [...history, newEntry];
    setHistory(newHistory);
    localStorage.setItem("scan_history", JSON.stringify(newHistory));
  };

  const handleScan = async () => {
    if (!command.trim()) return;

    if (!isValidUrlOrIp(command.trim())) {
      setScanResult("❌ Invalid URL or IP address. Example: https://example.com or 192.168.1.1");
      return;
    }

    if (!isLoggedIn && attemptsLeft <= 0) {
      setScanResult("❌ No attempts left. Please log in or register to continue.");
      return;
    }

    setLoading(true);
    setScanResult(null);

    const isTargetOnlyTool = ["ping", "dnsrecon", "traceroute"].includes(slug);
    const payload = isTargetOnlyTool
      ? { target: command.trim() }
      : { command: command.trim() };

    try {
      const response = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/scan/${slug}/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(isLoggedIn && { Authorization: `Bearer ${localStorage.getItem("access")}` }),
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      let output = data.output || "";

      if (data.error) {
        const errorMsg = `❌ Error: ${data.error}`;
        setScanResult(errorMsg);
        saveHistory(command, errorMsg);
      } else {
        if (data.error_output) output += `\n\n⚠️ Errors:\n${data.error_output}`;
        const cleaned = stripAnsi(output || "⚠️ No output received.");
        setScanResult(cleaned);
        saveHistory(command, cleaned);

        if (!isLoggedIn) {
          const newAttempts = attemptsLeft - 1;
          localStorage.setItem("guest_attempts", newAttempts);
          setAttemptsLeft(newAttempts);
        } else if ("attempts_left" in data) {
          setAttemptsLeft(data.attempts_left);
        }
      }

      setHasScanned(true);
    } catch (err) {
      const errMsg = `❌ Request failed: ${err.message}`;
      setScanResult(errMsg);
      saveHistory(command, errMsg);
      setHasScanned(true);
    }

    setLoading(false);
    setHistoryIndex(-1);
    setCommand("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") return handleScan();
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const newIndex = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(newIndex);
      setCommand(history[newIndex]?.command || "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex === -1) return;
      const newIndex = historyIndex === history.length - 1 ? -1 : historyIndex + 1;
      setHistoryIndex(newIndex);
      setCommand(newIndex === -1 ? "" : history[newIndex]?.command || "");
    }
  };

  const downloadHistory = () => {
    if (history.length === 0) return;
    const content = history.map((entry, i) =>
      `#${i + 1} [${new Date(entry.date).toLocaleString()}]\nCommand: ${entry.command}\nResult:\n${entry.result}\n\n---\n`
    ).join("");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `scan_history_${slug}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-zinc-950 p-6 text-zinc-100 mt-10 tool-block">
      <div className="max-w-4xl mx-auto">
        {loadingTool ? (
          <p className="text-sm">Loading tool data...</p>
        ) : toolError ? (
          <p className="text-red-500 font-medium">Error: {toolError}</p>
        ) : (
          <>
            <div className="flex items-center gap-4 mb-2">
              <BlurText
                text={`${toolData?.title || slug?.toUpperCase?.() || ""} Command`}
                delay={150}
                animateBy="words"
                direction="top"
                className="text-4xl font-semibold mb-2"
              />
              {toolData?.image && (
                <img src={toolData.image} alt={toolData.title} className="w-12 h-12 object-contain" />
              )}
            </div>
            <p className="text-sm text-zinc-400">{toolData?.command?.trim()}</p>
          </>
        )}

        <div className="mt-8">
          <h2 className="text-lg font-semibold mb-2">Enter your {slug?.toUpperCase()} command options</h2>
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              placeholder={"Enter command or target"}
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-grow p-2 rounded border border-zinc-700 bg-zinc-800 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={loading}
            />
            <button
              onClick={handleScan}
              disabled={loading || !command.trim() || (!isLoggedIn && attemptsLeft <= 0)}
              className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 flex items-center"
            >
              {loading ? "Scanning..." : <SearchIcon />}
            </button>
          </div>

          {!isLoggedIn && (
            <p className={`mt-2 text-sm ${attemptsLeft === 0 ? "text-red-500" : "text-zinc-300"}`}>
              Guest attempts left: {attemptsLeft}
              {attemptsLeft === 0 && " — Please log in or register to continue"}
            </p>
          )}

          {loading && (
            <div className="mt-6 flex justify-center items-center">
              <ScanLoader loading={loading} />
            </div>
          )}

          {!loading && scanResult && (
            <div className="mt-6 bg-zinc-800 text-zinc-200 p-4 rounded-lg max-h-96 overflow-y-auto">
              <h3 className="text-md font-semibold mb-2">Scan Results</h3>
              <pre className="whitespace-pre-wrap text-sm">{scanResult}</pre>
            </div>
          )}

          {hasScanned && !loading && (
            <div className="mt-4" onClick={downloadHistory}>
              <DownloadButton />
            </div>
          )}
        </div>

        <DrawCircleText title={slug} />

        {toolData?.content && (
          <div className="mt-6 prose prose-invert max-w-none">
            <div dangerouslySetInnerHTML={{ __html: toolData.content }} />
          </div>
        )}
      </div>
      <Pricing />
    </div>
  );
}
