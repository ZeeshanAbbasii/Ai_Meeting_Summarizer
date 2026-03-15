import { useState, useRef } from "react";

const ACCEPTED = [".mp3", ".wav", ".m4a", ".mp4"];

export default function UploadForm({ onUpload, loading }) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFile = (selectedFile) => {
    const allowedTypes = ["audio/mp3", "audio/wav", "audio/m4a", "video/mp4"];
    if (allowedTypes.includes(selectedFile.type) || 
        selectedFile.name.match(/\.(mp3|wav|m4a|mp4)$/i)) {
      setFile(selectedFile);
    } else {
      alert("Please upload MP3, WAV, M4A, or MP4 files only.");
    }
  };

  const handleSubmit = (e) => {
    e.stopPropagation(); // Prevent event bubbling to parent
    if (file && !loading) {
      onUpload(file);
    }
  };

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto" }}>
      <div
        className={`glass-card ${dragActive ? "active" : ""} ${loading ? "loading" : ""}`}
        style={{
          padding: "48px",
          textAlign: "center",
          cursor: loading ? "not-allowed" : "pointer",
          pointerEvents: loading ? "none" : "auto",
        }}
        onDragEnter={loading ? null : handleDrag}
        onDragLeave={loading ? null : handleDrag}
        onDragOver={loading ? null : handleDrag}
        onDrop={loading ? null : handleDrop}
        onClick={() => !loading && document.getElementById("file-input").click()}
      >
        <input
          id="file-input"
          type="file"
          accept=".mp3,.wav,.m4a,.mp4"
          onChange={(e) => handleFile(e.target.files[0])}
          style={{ display: "none" }}
        />

        <div style={{
          width: 64, height: 64, borderRadius: 16,
          background: file ? "var(--green-soft)" : "var(--accent-soft)",
          border: `2px solid ${file ? "#22c55e30" : "var(--accent-glow)"}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 24px",
        }}>
          {file ? (
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 11l3 3 8-8"/>
              <path d="M21 11l-9 9"/>
              <path d="M3 11l3 3"/>
            </svg>
          ) : (
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="14" rx="2" ry="2"/>
              <path d="M7 8h10M7 12h10"/>
              <path d="M3 16v1a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-1"/>
              <circle cx="8" cy="10" r="1" fill="var(--accent)"/>
              <circle cx="12" cy="10" r="1" fill="var(--accent)"/>
              <circle cx="16" cy="10" r="1" fill="var(--accent)"/>
            </svg>
          )}
        </div>

        <h3 style={{
          fontSize: 20,
          fontWeight: 600,
          color: "var(--text-primary)",
          marginBottom: 8,
          fontFamily: "var(--font-display)",
        }}>
          {loading ? "Uploading and analyzing..." : (file ? file.name : "Drop your meeting audio here")}
        </h3>

        <p style={{ 
          fontSize: 14, 
          color: "var(--text-muted)", 
          fontFamily: "var(--font-mono)",
          marginBottom: 24,
        }}>
          {loading 
            ? "Processing your audio file..." 
            : (file 
                ? `${(file.size / 1024 / 1024).toFixed(2)} MB · ready to process` 
                : "or click to browse • MP3, WAV, M4A, MP4 supported")
          }
        </p>

        <button
          onClick={handleSubmit}
          disabled={!file || loading}
          style={{
            padding: "12px 24px",
            background: file && !loading ? "var(--accent)" : "var(--bg-hover)",
            color: file && !loading ? "var(--bg-base)" : "var(--text-muted)",
            border: "none",
            borderRadius: 8,
            fontSize: 14,
            fontWeight: 600,
            cursor: file && !loading ? "pointer" : "not-allowed",
            fontFamily: "var(--font-body)",
            transition: "all 0.2s ease",
          }}
        >
          {loading ? "Processing..." : "Analyze Meeting"}
        </button>
      </div>

      <div style={{
        marginTop: 32,
        padding: "20px",
        background: "var(--bg-surface)",
        borderRadius: 12,
        border: "1px solid var(--border)",
      }}>
        <h4 style={{
          fontSize: 14,
          fontWeight: 600,
          color: "var(--text-primary)",
          marginBottom: 16,
          fontFamily: "var(--font-display)",
        }}>
          What you'll get
        </h4>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {[
            { icon: "TXT", label: "Full transcript", desc: "Word-by-word with timestamps" },
            { icon: "AI", label: "AI summary", desc: "Key points and insights" },
            { icon: "✓", label: "Decisions", desc: "What was agreed upon" },
            { icon: "→", label: "Action items", desc: "Tasks with owners & deadlines" },
          ].map(({ icon, label, desc }) => (
            <div key={label} style={{ display: "flex", gap: 12 }}>
              <span style={{ 
                fontSize: 14, 
                fontWeight: 600,
                color: "var(--accent)",
                fontFamily: "var(--font-mono)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 32,
                height: 32,
                background: "var(--accent-soft)",
                borderRadius: 6
              }}>{icon}</span>
              <div>
                <div style={{ 
                  fontSize: 14, 
                  fontWeight: 500, 
                  color: "var(--text-primary)",
                  marginBottom: 2,
                }}>{label}</div>
                <div style={{ 
                  fontSize: 12, 
                  color: "var(--text-muted)",
                  lineHeight: 1.4,
                }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
