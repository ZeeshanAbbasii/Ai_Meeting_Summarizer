import { useState } from "react";
import UploadForm from "./components/UploadForm";
import ProgressBar from "./components/ProgressBar";
import ResultCard from "./components/ResultCard";
import { uploadMeeting, pollUntilDone } from "./api/meetingApi";
import "./index.css";

export default function App() {
  const [stage, setStage] = useState("idle");
  const [status, setStatus] = useState("pending");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [fileName, setFileName] = useState(null);

  // Debug stage changes
  console.log("STAGE:", stage);

  const handleUpload = async (file) => {
    console.log("Upload started for file:", file.name);
    
    // Force immediate state update
    console.log("About to set stage to processing");
    setStage("processing");
    
    // Add a small delay to ensure React updates
    await new Promise(resolve => setTimeout(resolve, 10));
    
    console.log("Stage set to processing, current stage:", stage);
    
    setError(null);
    setResult(null);
    setFileName(file.name);
    setStatus("transcribing");
    
    try {
      console.log("Calling upload API...");
      const { job_id } = await uploadMeeting(file);
      console.log("Upload successful, job_id:", job_id);
      
      console.log("Starting polling...");
      const finalResult = await pollUntilDone(job_id, setStatus);
      console.log("Processing complete:", finalResult);
      console.log("Setting result and stage to done");
      setResult(finalResult);
      setStage("done");
      console.log("Stage should now be 'done'");
    } catch (err) {
      console.error("Upload failed:", err);
      setError(err.message || "Upload failed");
      setStage("error");
    }
  };

  const reset = () => {
    setStage("idle");
    setStatus("pending");
    setResult(null);
    setError(null);
    setFileName(null);
  };

  return (
    <div style={{ minHeight: "100vh", position: "relative", zIndex: 1 }}>
      {/* Header */}
      <header style={{
        padding: "24px 32px",
        background: "var(--bg-surface)",
        borderBottom: "1px solid var(--border)",
        position: "sticky",
        top: 0,
        zIndex: 10,
      }} className="header-gradient">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: "var(--accent-soft)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18,
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="14" rx="2" ry="2"/>
              <path d="M7 8h10M7 12h10"/>
              <path d="M3 16v1a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-1"/>
              <circle cx="8" cy="10" r="1" fill="var(--accent)"/>
              <circle cx="12" cy="10" r="1" fill="var(--accent)"/>
              <circle cx="16" cy="10" r="1" fill="var(--accent)"/>
            </svg>
          </div>
          <div>
            <div style={{ 
              fontSize: 18, 
              fontWeight: 700, 
              color: "var(--text-primary)", 
              letterSpacing: "-0.02em",
              fontFamily: "var(--font-display)" 
            }}>
              AI Meeting Summarizer
            </div>
            <div style={{ fontSize: 12, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
              Whisper · Llama 3 · Local
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ padding: "32px", maxWidth: "1200px", margin: "0 auto" }}>
        {stage === "idle" && <UploadForm key="upload-form" onUpload={handleUpload} />}
        {stage === "processing" && <ProgressBar status={status} />}
        {(stage === "done" || (result && stage !== "error")) && <ResultCard result={result} fileName={fileName} />}
        {stage === "error" && (
          <div style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--red)",
            borderRadius: 12,
            padding: 24,
            textAlign: "center",
            color: "var(--text-secondary)",
          }}>
            <h3 style={{ color: "var(--red)", marginBottom: 8 }}>Upload Failed</h3>
            <p>{error}</p>
            <button
              onClick={reset}
              style={{
                marginTop: 16,
                padding: "8px 16px",
                background: "var(--accent)",
                color: "var(--bg-base)",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontFamily: "var(--font-body)",
                fontSize: 14,
              }}
            >
              Try Again
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
