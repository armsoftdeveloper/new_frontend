import React, { useEffect, useState } from "react";
import { FiDownload } from "react-icons/fi";

const ScanHistory = () => {
  const [scans, setScans] = useState([]);

  const accessToken =
    typeof window !== "undefined" ? localStorage.getItem("access") : null;

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const fetchScans = async () => {
    if (!accessToken) return;
    const res = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/users/scans/`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (res.ok) {
      const data = await res.json();
      setScans(data);
    }
  };

  useEffect(() => {
    fetchScans();
  }, []);

  const downloadScan = async (scanId) => {
    const res = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/users/scans/${scanId}/download/`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (res.ok) {
      const blob = await res.blob();
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.download = `scan-${scanId}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="p-6 bg-zinc-950 text-zinc-100 min-h-screen">
      <h2 className="text-2xl font-semibold mb-6">🧪 Scan History</h2>

      {scans.length === 0 ? (
        <p className="text-zinc-400 italic">No scans found.</p>
      ) : (
        <div className="space-y-3">
          {scans.map((scan) => (
            <div
              key={scan.id}
              className="bg-zinc-800 p-4 rounded flex justify-between items-center"
            >
              <span>
                <strong>{scan.scanner}</strong> —{" "}
                {new Date(scan.created_at).toLocaleString()}
              </span>
              <button
                onClick={() => downloadScan(scan.id)}
                className="text-indigo-400 hover:text-indigo-200 flex items-center gap-1"
              >
                <FiDownload />
                <span>Download</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ScanHistory;
