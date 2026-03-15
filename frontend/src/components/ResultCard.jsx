export default function ResultCard({ result, fileName }) {
  const copyAll = () => {
    const text = [
      `Meeting: ${fileName || "Untitled"}`,
      "",
      `Summary:`,
      result.summary || "No summary available",
      "",
      `Decisions:`,
      ...(result.decisions || []).map(d => `• ${d}`),
      "",
      `Action Items:`,
      ...(result.action_items || []).map(item => 
        `• ${item.task} (Owner: ${item.owner || "Unassigned"}, Due: ${item.due_date || "Not specified"})`
      ),
      "",
      `Key Topics:`,
      ...(result.key_topics || []).map(t => `• ${t}`),
      "",
      `Full Transcript:`,
      result.transcript || "No transcript available",
    ].join("\n");

    navigator.clipboard.writeText(text);
  };

  if (!result) return null;

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
      {/* Header */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 32,
      }}>
        <div>
          <div className="complete-badge" style={{ marginBottom: 12 }}>
            Analysis complete
          </div>
          <h2 style={{
            fontSize: 24,
            fontWeight: 700,
            color: "var(--text-primary)",
            fontFamily: "var(--font-display)",
            marginBottom: 4,
          }}>
            {fileName || "Meeting Analysis"}
          </h2>
          <p style={{
            fontSize: 14,
            color: "var(--text-muted)",
            fontFamily: "var(--font-mono)",
          }}>
            Processed with Whisper + Llama 3
          </p>
        </div>
        <button
          onClick={copyAll}
          className="ghost-button"
        >
          Copy all
        </button>
      </div>

      {/* Results Grid */}
      <div className="results-grid">
        {/* Left Column: Summary + Decisions + Action Items */}
        <div>
          {/* Summary */}
          <div style={{
            background: "var(--bg-surface)",
            borderRadius: 12,
            padding: 24,
            marginBottom: 24,
            border: "1px solid var(--border)",
          }} className="card-glow">
            <h3 style={{
              fontSize: 16,
              fontWeight: 600,
              color: "var(--text-primary)",
              marginBottom: 16,
              fontFamily: "var(--font-display)",
            }}>
              Summary
            </h3>
            <p style={{ 
              margin: 0, 
              lineHeight: 1.75, 
              color: "var(--text-secondary)", 
              fontSize: 14 
            }}>
              {result.summary || "No summary available — try uploading a clearer audio file."}
            </p>
          </div>

          {/* Decisions */}
          {result.decisions?.length > 0 && (
            <div style={{
              background: "var(--bg-surface)",
              borderRadius: 12,
              padding: 24,
              marginBottom: 24,
              border: "1px solid var(--border)",
            }} className="card-glow">
              <h3 style={{
                fontSize: 16,
                fontWeight: 600,
                color: "var(--text-primary)",
                marginBottom: 16,
                fontFamily: "var(--font-display)",
              }}>
                Decisions Made
              </h3>
              <div>
                {result.decisions.map((d, i) => (
                  <div key={i} className="decision-item">
                    {d}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Items */}
          {result.action_items?.length > 0 && (
            <div style={{
              background: "var(--bg-surface)",
              borderRadius: 12,
              padding: 24,
              border: "1px solid var(--border)",
            }} className="card-glow">
              <h3 style={{
                fontSize: 16,
                fontWeight: 600,
                color: "var(--text-primary)",
                marginBottom: 16,
                fontFamily: "var(--font-display)",
              }}>
                Action Items
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {result.action_items.map((item, i) => (
                  <div key={i} className="action-card">
                    <div className="task-name">{item.task}</div>
                    <div className="task-owner">{item.owner || "Unassigned"}</div>
                    <div className="task-due">{item.due_date || "Not specified"}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Key Topics */}
        <div>
          {result.key_topics?.length > 0 && (
            <div style={{
              background: "var(--bg-surface)",
              borderRadius: 12,
              padding: 24,
              border: "1px solid var(--border)",
            }} className="card-glow">
              <h3 style={{
                fontSize: 16,
                fontWeight: 600,
                color: "var(--text-primary)",
                marginBottom: 16,
                fontFamily: "var(--font-display)",
              }}>
                Key Topics
              </h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {result.key_topics.map((t, i) => (
                  <span key={i} className="topic-pill">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Transcript - Full Width */}
      <div className="results-full-width">
        <div style={{
          background: "var(--bg-surface)",
          borderRadius: 12,
          padding: 24,
          border: "1px solid var(--border)",
        }} className="card-glow">
          <h3 style={{
            fontSize: 16,
            fontWeight: 600,
            color: "var(--text-primary)",
            marginBottom: 16,
            fontFamily: "var(--font-display)",
          }}>
            Full Transcript
          </h3>
          <div className="transcript-box">
            {result.transcript || "No transcript available"}
          </div>
        </div>
      </div>
    </div>
  );
}
