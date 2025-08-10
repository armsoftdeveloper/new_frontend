import React, { useState, useEffect, useRef } from 'react';
import { ScanLoader } from "@/components/loaders/ScanLoader";
import SearchIcon from '@mui/icons-material/Search';
import { FiLock } from "react-icons/fi";
import { motion } from "framer-motion";

const apiUrl = process.env.NEXT_PUBLIC_API_URL;
const CYCLES_PER_LETTER = 2;
const SHUFFLE_TIME = 50;
const CHARS = "!@#$%^&*():{};|,.<>/?";

const ScrambleDownloadButton = ({
  onClick,
  disabled = false,
  label = "Download results",
  icon = <FiLock />
}) => {
  const intervalRef = useRef(null);
  const [text, setText] = useState(label);

  const stopScramble = (target = label) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setText(target);
  };

  const scramble = () => {
    const TARGET = label;
    let pos = 0;

    stopScramble(TARGET);

    intervalRef.current = setInterval(() => {
      const scrambled = TARGET.split("")
        .map((char, index) => {
          if (pos / CYCLES_PER_LETTER > index) return char;
          const r = Math.floor(Math.random() * CHARS.length);
          return CHARS[r];
        })
        .join("");

      setText(scrambled);
      pos++;

      if (pos >= TARGET.length * CYCLES_PER_LETTER) {
        stopScramble(TARGET);
      }
    }, SHUFFLE_TIME);
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <motion.button
      type="button"
      whileHover={{ scale: disabled ? 1 : 1.025 }}
      whileTap={{ scale: disabled ? 1 : 0.975 }}
      onMouseEnter={disabled ? undefined : scramble}
      onMouseLeave={() => stopScramble(label)}
      onClick={disabled ? undefined : onClick}
      aria-disabled={disabled}
      className={`group relative overflow-hidden rounded-lg border border-neutral-500 px-4 py-2 font-mono font-medium uppercase transition-colors
        ${disabled
          ? "bg-neutral-800 text-neutral-500 cursor-not-allowed"
          : "bg-neutral-700 text-neutral-300 hover:text-indigo-300"
        }`}
    >
      <div className="relative z-10 flex items-center gap-2">
        {icon}
        <span>{text}</span>
      </div>
      {!disabled && (
        <motion.span
          initial={{ y: "100%" }}
          animate={{ y: "-100%" }}
          transition={{ repeat: Infinity, repeatType: "mirror", duration: 1, ease: "linear" }}
          className="absolute inset-0 z-0 scale-125 bg-gradient-to-t from-indigo-400/0 from-40% via-indigo-400 to-indigo-400/0 to-60% opacity-0 transition-opacity group-hover:opacity-100"
        />
      )}
    </motion.button>
  );
};

const CustomScanPage = () => {
  const [command, setCommand] = useState('');
  const [scanType, setScanType] = useState('custom');
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubcategories, setSelectedSubcategories] = useState({});
  const [loading, setLoading] = useState(false);
  const [scanResult, setScanResult] = useState([]);

  const fetchCategories = async () => {
    try {
      const response = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/navigation/`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories([]);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleScanTypeChange = (e) => setScanType(e.target.value);

  const handleScan = async () => {
    if (!command.trim() || Object.keys(selectedSubcategories).length === 0) return;

    setLoading(true);
    setScanResult([]);

    const payload = {
      command: command.trim(),
      scanners: Object.values(selectedSubcategories).flatMap(Object.values).flat(),
      scan_type: scanType,
    };

    try {
      const response = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/custom-scan/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const data = await response.json();

      if (data.results && Array.isArray(data.results)) {
        const formattedResults = data.results.map((result) => ({
          scanner: result.scanner || 'Unknown Scanner',
          output: result.output || result.error || 'No output received',
        }));
        setScanResult(formattedResults);
      } else {
        setScanResult([{ scanner: 'Error', output: 'Invalid response format' }]);
      }
    } catch (err) {
      setScanResult([{ scanner: 'Error', output: `Request failed: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  const setToolChecked = (categorySlug, subcategorySlug, toolSlug, isChecked) => {
    const catKey = String(categorySlug);
    const subKey = String(subcategorySlug);
    const toolKey = String(toolSlug);

    setSelectedSubcategories((prev) => {
      const next = { ...prev };
      if (!next[catKey]) next[catKey] = {};
      if (!next[catKey][subKey]) next[catKey][subKey] = [];

      const arr = next[catKey][subKey];

      if (isChecked) {
        if (!arr.includes(toolKey)) next[catKey][subKey] = [...arr, toolKey];
      } else {
        next[catKey][subKey] = arr.filter((t) => t !== toolKey);
        if (next[catKey][subKey].length === 0) delete next[catKey][subKey];
        if (Object.keys(next[catKey]).length === 0) delete next[catKey];
      }

      return next;
    });
  };

  const handleCategoryToggle = (categorySlug) => {
    setSelectedCategory((prevCategory) => (prevCategory === categorySlug ? null : categorySlug));
  };

  const handleDownload = () => {
    if (scanResult.length === 0) return;

    const header = [
      `Command: ${command || '-'}`,
      `Scan type: ${scanType}`,
      `Date: ${new Date().toISOString()}`
    ].join('\n');

    const body = scanResult.map((result, i) => {
      return `
========================================
#${i + 1} Scanner: ${result.scanner}
========================================
${formatOutput(result.output)}
`.trim();
    }).join('\n\n');

    const formattedText = `${header}\n\n${body}\n`;

    const blob = new Blob([formattedText], { type: 'text/plain;charset=utf-8' });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = `scan_results_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(href);
  };

  const formatOutput = (output) => {
    if (typeof output === 'string') return output;
    if (typeof output === 'object' && output !== null) {
      try { return JSON.stringify(output, null, 2); }
      catch { return 'Invalid object output'; }
    }
    return String(output);
  };

  return (
    <div className="min-h-screen bg-zinc-950 p-6 text-zinc-100 mt-20">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-2">
          <h1 className="text-4xl font-semibold mb-2">Multiply Scan</h1>
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-semibold mb-2">Enter Command or Target</h2>
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Enter command or target"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              className="flex-grow p-2 rounded border border-zinc-700 bg-zinc-800 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-300 ease-in-out"
              disabled={loading}
            />
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-lg font-semibold mb-2">Select Scan Type</h2>
          <div className="flex gap-4">
            <label className="text-sm">
              <input
                type="radio"
                value="deep"
                checked={scanType === 'deep'}
                onChange={handleScanTypeChange}
                disabled={loading}
                className="mr-2"
              />
              Deep Scan
            </label>
            <label className="text-sm">
              <input
                type="radio"
                value="lite"
                checked={scanType === 'lite'}
                onChange={handleScanTypeChange}
                disabled={loading}
                className="mr-2"
              />
              Lite Scan
            </label>
            <label className="text-sm">
              <input
                type="radio"
                value="custom"
                checked={scanType === 'custom'}
                onChange={handleScanTypeChange}
                disabled={loading}
                className="mr-2"
              />
              Custom Scan
            </label>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-lg font-semibold mb-2">Select Categories and Tools</h2>
          <div className="space-y-4">
            {Array.isArray(categories) && categories.map((category) => (
              <div key={category.slug} className="group">
                <button
                  onClick={() => handleCategoryToggle(category.slug)}
                  className="w-full text-left text-sm font-semibold text-white bg-transparent border-b-2 border-dotted border-zinc-600 p-3 mb-2 hover:bg-zinc-800 transition-colors duration-300 ease-in-out"
                >
                  {category.name}
                </button>
                <div
                  className={`space-y-2 pl-4 transition-all duration-500 ease-in-out transform ${selectedCategory === category.slug ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'}`}
                  style={{ overflow: 'hidden' }}
                >
                  {category.subcategories && Array.isArray(category.subcategories)
                    ? category.subcategories.map((subcategory) => (
                        <div key={subcategory.slug} className="border-l-2 pl-4">
                          <p className="font-semibold text-white text-sm mb-2">{subcategory.name}</p>
                          {Array.isArray(subcategory.tools) &&
                            subcategory.tools.map((tool) => {
                              const inputId = `${category.slug}__${subcategory.slug}__${tool.slug}`;
                              const isChecked = Boolean(
                                selectedSubcategories[String(category.slug)]
                                  ?. [String(subcategory.slug)]
                                  ?.includes(String(tool.slug))
                              );
                              return (
                                <div key={inputId} className="flex items-center space-x-2 mb-2">
                                  <input
                                    type="checkbox"
                                    id={inputId}
                                    checked={isChecked}
                                    onChange={(e) =>
                                      setToolChecked(category.slug, subcategory.slug, tool.slug, e.target.checked)
                                    }
                                    className="h-4 w-4 text-indigo-600 border-zinc-600 rounded-sm bg-zinc-800 checked:bg-indigo-600 focus:ring-2 focus:ring-indigo-500 transition-all duration-300 ease-in-out"
                                  />
                                  <label htmlFor={inputId} className="text-sm text-white">
                                    {tool.title}
                                  </label>
                                </div>
                              );
                            })}
                        </div>
                      ))
                    : null}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex justify-center items-center">
          <button
            onClick={handleScan}
            disabled={loading || !command.trim() || Object.keys(selectedSubcategories).length === 0}
            className="px-6 py-3 text-white rounded-lg hover:bg-indigo-700 flex items-center transition-all duration-300 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <ScanLoader loading={true}/> : (<><SearchIcon className="mr-2" /> Run Scan</>)}
          </button>
        </div>

        <div className={`mt-6 bg-zinc-800 text-zinc-200 p-4 rounded-lg max-h-96 overflow-y-auto transition-opacity duration-500 ease-in-out ${scanResult.length > 0 ? 'opacity-100' : 'opacity-0'}`}>
          {scanResult.length > 0 ? (
            <>
              {scanResult.map((result, index) => (
                <div key={index} className="mb-6 p-4 bg-zinc-700 rounded-lg">
                  <h4 className="text-lg font-semibold mb-2 capitalize">{result.scanner}</h4>
                  <pre className="whitespace-pre-wrap text-sm text-zinc-200 p-3 bg-zinc-900 rounded">
                    {formatOutput(result.output)}
                  </pre>
                </div>
              ))}

              <div className="mt-2 flex justify-center">
                <ScrambleDownloadButton
                  onClick={handleDownload}
                  disabled={scanResult.length === 0}
                  label="Download Results"
                />
              </div>
            </>
          ) : (
            loading ? null : <div>No results available.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomScanPage;
