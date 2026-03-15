const STEPS = [
  { key: "pending",      label: "Queued",      icon: "○" },
  { key: "transcribing", label: "Transcribing", icon: "◎" },
  { key: "summarizing",  label: "Summarizing",  icon: "◎" },
  { key: "done",         label: "Complete",     icon: "●" },
];

export default function ProgressBar({ status }) {
  const getProgress = () => {
    switch (status) {
      case "pending": return 0;
      case "transcribing": return 25;
      case "summarizing": return 75;
      case "done": return 100;
      default: return 0;
    }
  };

  const getStepLabel = () => {
    switch (status) {
      case "pending": return "Initializing...";
      case "transcribing": return "Transcribing audio with Whisper";
      case "summarizing": return "Analyzing with Llama 3";
      case "done": return "Analysis complete";
      default: return "Processing...";
    }
  };

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto", textAlign: "center" }}>
      <div style={{
        padding: "48px 24px",
        background: "var(--bg-surface)",
        borderRadius: 16,
        border: "1px solid var(--border)",
      }}>
        {/* Animated icon */}
        <div style={{
          width: 48, height: 48, borderRadius: "50%",
          background: "var(--accent-soft)",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 24px",
          animation: status !== "done" ? "pulse 2s ease-in-out infinite" : "none",
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="14" rx="2" ry="2"/>
            <path d="M7 8h10M7 12h10"/>
            <path d="M3 16v1a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-1"/>
            <circle cx="8" cy="10" r="1" fill="var(--accent)"/>
            <circle cx="12" cy="10" r="1" fill="var(--accent)"/>
            <circle cx="16" cy="10" r="1" fill="var(--accent)"/>
          </svg>
        </div>

        {/* Progress bar with shimmer */}
        <div className="progress-bar" style={{ marginBottom: 16 }}>
          <div 
            className="progress-fill"
            style={{ width: `${getProgress()}%` }}
          />
        </div>

        {/* Step label */}
        <div style={{
          fontSize: 14,
          color: "var(--text-secondary)",
          fontFamily: "var(--font-mono)",
          fontWeight: 500,
        }}>
          {getStepLabel()}
        </div>

        {status === "done" && (
          <div className="complete-badge" style={{ marginTop: 16 }}>
            Analysis complete
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.05); }
        }
      `}</style>
    </div>
  );
}
