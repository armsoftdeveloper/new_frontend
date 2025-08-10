import { useState, useRef } from "react";

export const MacTerminal = () => {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isRunning, setIsRunning] = useState(false);
  const inputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isRunning) return;

    setHistory((prev) => [...prev, `$ ${input}`]);
    setCommandHistory((prev) => [...prev, input]);
    setHistoryIndex(-1);
    setIsRunning(true);
    setHistory((prev) => [...prev, "⏳ scanning..."]);

    const [cmd, ...args] = input.trim().split(" ");

    if (cmd === "ping" && args.length > 0) {
      await handlePing(args.join(" "));
    } else {
      setHistory((prev) => [...prev, `❌ Command not found: ${input}`]);
    }

    setIsRunning(false);
    setInput("");
  };

  const handlePing = async (target) => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      const payload = { target };
      const response = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/scan/ping/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      setHistory((prev) => {
        const filtered = prev.filter((line) => line !== "⏳ scanning...");
        if (data.output) {
          return [...filtered, ...data.output.split("\n")];
        } else if (data.error_output) {
          return [...filtered, ...data.error_output.split("\n")];
        } else if (data.error) {
          return [...filtered, `❌ ${data.error}`];
        } else {
          return [...filtered, JSON.stringify(data, null, 2)];
        }
      });
    } catch (err) {
      setHistory((prev) => [
        ...prev.filter((line) => line !== "⏳ scanning..."),
        `❌ Error: ${err.message}`,
      ]);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      const newIndex = Math.min(commandHistory.length - 1, historyIndex + 1);
      setHistoryIndex(newIndex);
      setInput(commandHistory[commandHistory.length - 1 - newIndex] || "");
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const newIndex = Math.max(-1, historyIndex - 1);
      setHistoryIndex(newIndex);
      setInput(
        newIndex === -1
          ? ""
          : commandHistory[commandHistory.length - 1 - newIndex] || ""
      );
    }
  };

  return (
    <div className="rounded-xl bg-zinc-900 shadow-xl overflow-hidden max-w-3xl mx-auto my-12">
      <div className="flex items-center gap-2 bg-zinc-800 px-4 py-2">
        <div className="h-3 w-3 rounded-full bg-red-500" />
        <div className="h-3 w-3 rounded-full bg-yellow-500" />
        <div className="h-3 w-3 rounded-full bg-green-500" />
      </div>
      <div className="px-4 py-3 text-sm font-mono text-zinc-100 h-80 overflow-y-auto">
        {[...history].map((line, i) => (
          <div key={i}>{line}</div>
        ))}
        <form onSubmit={handleSubmit} className="flex mt-2">
          <span className="text-blue-400 mr-2">$</span>
          <input
            ref={inputRef}
            type="text"
            className="flex-1 bg-transparent outline-none text-zinc-100 disabled:opacity-50"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isRunning ? "waiting for response..." : "Type a command..."}
            disabled={isRunning}
            autoFocus
          />
        </form>
      </div>
    </div>
  );
};
