import { useState, useEffect, useRef, useCallback } from "react";

const WEIGHTS = { hr: 0.2, hrv: 0.25, spo2: 0.25, reaction: 0.3 };

function scoreHR(hr) {
  if (!hr) return 0.5;
  if (hr >= 60 && hr <= 90) return 0;
  if (hr >= 50 && hr < 60) return 0.3;
  if (hr > 90 && hr <= 100) return 0.3;
  if (hr > 100 && hr <= 120) return 0.6;
  if (hr > 120) return 1;
  return 0.8;
}

function scoreHRV(hrv) {
  if (!hrv) return 0.5;
  if (hrv >= 40) return 0;
  if (hrv >= 25) return 0.3;
  if (hrv >= 15) return 0.65;
  return 1;
}

function scoreSpO2(spo2) {
  if (!spo2) return 0.5;
  if (spo2 >= 97) return 0;
  if (spo2 >= 95) return 0.2;
  if (spo2 >= 93) return 0.55;
  return 1;
}

function scoreReaction(ms) {
  if (!ms) return 0.5;
  if (ms < 280) return 0;
  if (ms < 350) return 0.2;
  if (ms < 420) return 0.45;
  if (ms < 550) return 0.7;
  return 1;
}

function computeScore({ hr, hrv, spo2, reactionMs, hasReaction }) {
  const w = hasReaction ? WEIGHTS : { hr: 0.3, hrv: 0.35, spo2: 0.35, reaction: 0 };
  return (
    scoreHR(hr) * w.hr +
    scoreHRV(hrv) * w.hrv +
    scoreSpO2(spo2) * w.spo2 +
    (hasReaction ? scoreReaction(reactionMs) * w.reaction : 0)
  );
}

function getLevel(score) {
  if (score < 0.3) return "green";
  if (score < 0.6) return "yellow";
  return "red";
}

const LEVEL_DATA = {
  green: {
    label: "CLEAR",
    sub: "No significant impairment detected",
    tip: "Metrics within normal range. Stay aware.",
    color: "#00e87a",
    glow: "rgba(0,232,122,0.5)",
    bg: "rgba(0,232,122,0.08)",
  },
  yellow: {
    label: "CAUTION",
    sub: "Possible mild impairment detected",
    tip: "Do not drive. Wait and re-test.",
    color: "#ffd93d",
    glow: "rgba(255,217,61,0.5)",
    bg: "rgba(255,217,61,0.08)",
  },
  red: {
    label: "IMPAIRED",
    sub: "Significant impairment detected",
    tip: "Do not drive or operate machinery.",
    color: "#ff3b5c",
    glow: "rgba(255,59,92,0.5)",
    bg: "rgba(255,59,92,0.08)",
  },
};

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Barlow+Condensed:wght@300;400;600;700;900&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0a0c10; }
  :root {
    --bg: #0a0c10;
    --bg2: #12151c;
    --bg3: #1a1e28;
    --border: rgba(255,255,255,0.07);
    --text: #e8ecf4;
    --muted: #5a6070;
    --mono: 'Share Tech Mono', monospace;
    --display: 'Barlow Condensed', sans-serif;
  }
  .app {
    font-family: var(--display);
    background: var(--bg);
    min-height: 100vh;
    color: var(--text);
    max-width: 440px;
    margin: 0 auto;
    padding: 0 0 80px;
    position: relative;
    overflow-x: hidden;
  }
  .scanline {
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px);
    pointer-events: none;
    z-index: 100;
  }
  .header {
    padding: 28px 24px 16px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .logo-mark {
    width: 36px; height: 36px;
    border: 2px solid var(--text);
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 14px;
    flex-shrink: 0;
    position: relative;
    overflow: hidden;
  }
  .logo-mark::before {
    content: '';
    position: absolute;
    top: 0; left: -100%;
    width: 60%; height: 100%;
    background: rgba(255,255,255,0.05);
    transform: skewX(-20deg);
    animation: shimmer 3s infinite;
  }
  @keyframes shimmer { 0%,100%{left:-100%} 50%{left:150%} }
  .header-title { line-height: 1; }
  .header-title h1 { font-size: 22px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; }
  .header-title p { font-family: var(--mono); font-size: 10px; color: var(--muted); margin-top: 3px; letter-spacing: 1px; }
  .tabs {
    display: flex;
    border-bottom: 1px solid var(--border);
    padding: 0 24px;
    gap: 0;
  }
  .tab {
    font-family: var(--display);
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: var(--muted);
    background: none;
    border: none;
    cursor: pointer;
    padding: 14px 0;
    margin-right: 24px;
    position: relative;
    transition: color 0.2s;
  }
  .tab.active { color: var(--text); }
  .tab.active::after {
    content: '';
    position: absolute;
    bottom: -1px; left: 0; right: 0;
    height: 2px;
    background: var(--text);
  }
  .tab-content { padding: 24px; }
  .section-label {
    font-family: var(--mono);
    font-size: 10px;
    letter-spacing: 2px;
    color: var(--muted);
    text-transform: uppercase;
    margin-bottom: 14px;
  }
  .metric-row {
    background: var(--bg2);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 14px 16px;
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .metric-icon {
    width: 36px; height: 36px;
    background: var(--bg3);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px;
    flex-shrink: 0;
  }
  .metric-info { flex: 1; }
  .metric-name {
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.5px;
    margin-bottom: 2px;
  }
  .metric-hint {
    font-family: var(--mono);
    font-size: 10px;
    color: var(--muted);
  }
  .metric-input {
    font-family: var(--mono);
    font-size: 18px;
    font-weight: 700;
    width: 72px;
    text-align: right;
    background: var(--bg3);
    border: 1px solid var(--border);
    color: var(--text);
    border-radius: 8px;
    padding: 8px 10px;
    outline: none;
    transition: border-color 0.2s;
    -moz-appearance: textfield;
  }
  .metric-input::-webkit-outer-spin-button,
  .metric-input::-webkit-inner-spin-button { -webkit-appearance: none; }
  .metric-input:focus { border-color: rgba(255,255,255,0.25); }
  .metric-unit {
    font-family: var(--mono);
    font-size: 10px;
    color: var(--muted);
    min-width: 28px;
  }
  .watch-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: var(--bg2);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 8px 14px;
    font-family: var(--mono);
    font-size: 10px;
    color: var(--muted);
    margin-bottom: 20px;
    letter-spacing: 1px;
  }
  .watch-dot {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: #00e87a;
    animation: pulse-dot 2s infinite;
  }
  @keyframes pulse-dot { 0%,100%{opacity:1} 50%{opacity:0.3} }
  .reaction-area {
    text-align: center;
    padding: 0;
  }
  .reaction-btn {
    width: 100%;
    height: 180px;
    border-radius: 16px;
    border: 2px solid var(--border);
    font-family: var(--display);
    font-size: 20px;
    font-weight: 700;
    letter-spacing: 3px;
    text-transform: uppercase;
    cursor: pointer;
    transition: all 0.15s;
    position: relative;
    overflow: hidden;
  }
  .reaction-btn.waiting { background: var(--bg2); color: var(--muted); }
  .reaction-btn.ready { background: #1a1e28; color: var(--muted); animation: none; }
  .reaction-btn.go {
    background: #00e87a;
    color: #0a0c10;
    border-color: #00e87a;
    animation: btn-pulse 0.5s ease-out;
  }
  @keyframes btn-pulse { 0%{transform:scale(0.97)} 60%{transform:scale(1.02)} 100%{transform:scale(1)} }
  .reaction-btn.too-early { background: #ff3b5c; color: white; border-color: #ff3b5c; }
  .reaction-btn.done { background: var(--bg2); color: var(--text); border-color: rgba(255,255,255,0.2); }
  .results-list {
    margin-top: 16px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .result-chip {
    background: var(--bg2);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 5px 12px;
    font-family: var(--mono);
    font-size: 11px;
  }
  .analyze-btn {
    width: 100%;
    margin-top: 24px;
    padding: 18px;
    background: var(--text);
    color: var(--bg);
    border: none;
    border-radius: 12px;
    font-family: var(--display);
    font-size: 16px;
    font-weight: 900;
    letter-spacing: 4px;
    text-transform: uppercase;
    cursor: pointer;
    transition: opacity 0.2s, transform 0.1s;
  }
  .analyze-btn:hover { opacity: 0.9; }
  .analyze-btn:active { transform: scale(0.98); }
  .analyze-btn:disabled { opacity: 0.3; cursor: not-allowed; }
  /* RESULT */
  .result-screen {
    padding: 24px;
    animation: fade-in 0.4s ease-out;
  }
  @keyframes fade-in { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  .traffic-light {
    background: #080a0e;
    border: 1px solid var(--border);
    border-radius: 24px;
    padding: 24px 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    margin-bottom: 20px;
    position: relative;
    overflow: hidden;
  }
  .traffic-light::before {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.03), transparent 60%);
  }
  .light-housing {
    background: #111418;
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 999px;
    padding: 14px 10px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    position: relative;
  }
  .bulb {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    transition: box-shadow 0.5s, background 0.5s;
  }
  .bulb.dim { background: #1a1e24; box-shadow: none; }
  .bulb.lit-red { background: #ff3b5c; box-shadow: 0 0 32px 8px rgba(255,59,92,0.7), 0 0 60px 16px rgba(255,59,92,0.3); }
  .bulb.lit-yellow { background: #ffd93d; box-shadow: 0 0 32px 8px rgba(255,217,61,0.7), 0 0 60px 16px rgba(255,217,61,0.3); }
  .bulb.lit-green { background: #00e87a; box-shadow: 0 0 32px 8px rgba(0,232,122,0.7), 0 0 60px 16px rgba(0,232,122,0.3); }
  .result-label {
    font-size: 56px;
    font-weight: 900;
    letter-spacing: 6px;
    text-transform: uppercase;
    line-height: 1;
    transition: color 0.4s;
    text-align: center;
  }
  .result-sub {
    font-family: var(--mono);
    font-size: 11px;
    color: var(--muted);
    text-align: center;
    letter-spacing: 1px;
  }
  .result-tip {
    border-radius: 10px;
    padding: 14px 16px;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.5px;
    text-align: center;
    transition: background 0.4s, color 0.4s;
  }
  .score-bar-wrap { width: 100%; }
  .score-bar-track {
    height: 6px;
    background: var(--bg3);
    border-radius: 3px;
    overflow: hidden;
    margin-top: 8px;
  }
  .score-bar-fill {
    height: 100%;
    border-radius: 3px;
    transition: width 0.8s cubic-bezier(0.16,1,0.3,1), background 0.4s;
  }
  .score-bar-label {
    display: flex;
    justify-content: space-between;
    font-family: var(--mono);
    font-size: 9px;
    color: var(--muted);
    margin-top: 4px;
  }
  .breakdown-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-top: 16px;
  }
  .breakdown-cell {
    background: var(--bg2);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 12px;
  }
  .breakdown-cell-name {
    font-family: var(--mono);
    font-size: 9px;
    color: var(--muted);
    letter-spacing: 1.5px;
    text-transform: uppercase;
    margin-bottom: 6px;
  }
  .breakdown-cell-val {
    font-size: 20px;
    font-weight: 700;
    letter-spacing: 1px;
  }
  .breakdown-cell-status {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 1px;
    margin-top: 2px;
  }
  .retest-btn {
    width: 100%;
    margin-top: 20px;
    padding: 16px;
    background: var(--bg2);
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: 12px;
    font-family: var(--display);
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 3px;
    text-transform: uppercase;
    cursor: pointer;
    transition: background 0.2s;
  }
  .retest-btn:hover { background: var(--bg3); }
  .disclaimer {
    margin-top: 16px;
    padding: 12px 14px;
    background: var(--bg2);
    border-radius: 10px;
    border-left: 3px solid var(--muted);
    font-family: var(--mono);
    font-size: 9px;
    color: var(--muted);
    line-height: 1.6;
    letter-spacing: 0.5px;
  }
`;

const statusColor = (score) => {
  if (score < 0.25) return "#00e87a";
  if (score < 0.5) return "#7ddc8a";
  if (score < 0.65) return "#ffd93d";
  if (score < 0.8) return "#ff9f43";
  return "#ff3b5c";
};

const metricStatus = (score) => {
  if (score < 0.3) return { label: "NORMAL", color: "#00e87a" };
  if (score < 0.6) return { label: "ATYPICAL", color: "#ffd93d" };
  return { label: "FLAGGED", color: "#ff3b5c" };
};

export default function App() {
  const [tab, setTab] = useState("metrics");
  const [hr, setHr] = useState("");
  const [hrv, setHrv] = useState("");
  const [spo2, setSpo2] = useState("");
  const [reactionResults, setReactionResults] = useState([]);
  const [reactionState, setReactionState] = useState("idle"); // idle | waiting | ready | go | too-early | done
  const [reactionMs, setReactionMs] = useState(null);
  const [result, setResult] = useState(null);
  const [showResult, setShowResult] = useState(false);

  const timerRef = useRef(null);
  const startRef = useRef(null);

  const startReactionTest = useCallback(() => {
    setReactionState("waiting");
    setReactionMs(null);
    if (timerRef.current) clearTimeout(timerRef.current);
    const delay = 1500 + Math.random() * 3000;
    timerRef.current = setTimeout(() => {
      setReactionState("go");
      startRef.current = Date.now();
    }, delay);
  }, []);

  const handleReactionTap = useCallback(() => {
    if (reactionState === "idle" || reactionState === "done") {
      startReactionTest();
    } else if (reactionState === "waiting") {
      clearTimeout(timerRef.current);
      setReactionState("too-early");
      setTimeout(() => setReactionState("idle"), 1200);
    } else if (reactionState === "go") {
      const ms = Date.now() - startRef.current;
      setReactionMs(ms);
      setReactionResults((prev) => [...prev.slice(-4), ms]);
      setReactionState("done");
    } else if (reactionState === "ready") {
      startReactionTest();
    }
  }, [reactionState, startReactionTest]);

  const avgReaction = reactionResults.length
    ? Math.round(reactionResults.reduce((a, b) => a + b, 0) / reactionResults.length)
    : null;

  const canAnalyze = hr || hrv || spo2 || avgReaction;

  const analyze = () => {
    const hasReaction = avgReaction !== null;
    const score = computeScore({
      hr: hr ? Number(hr) : null,
      hrv: hrv ? Number(hrv) : null,
      spo2: spo2 ? Number(spo2) : null,
      reactionMs: avgReaction,
      hasReaction,
    });
    const level = getLevel(score);
    setResult({
      score,
      level,
      hr: hr ? Number(hr) : null,
      hrv: hrv ? Number(hrv) : null,
      spo2: spo2 ? Number(spo2) : null,
      reaction: avgReaction,
      hasReaction,
    });
    setShowResult(true);
  };

  const reset = () => {
    setShowResult(false);
    setResult(null);
    setHr(""); setHrv(""); setSpo2("");
    setReactionResults([]);
    setReactionMs(null);
    setReactionState("idle");
    setTab("metrics");
  };

  const btnLabel = () => {
    if (reactionState === "idle" || reactionState === "done") return "TAP TO BEGIN";
    if (reactionState === "waiting") return "WAIT FOR GREEN...";
    if (reactionState === "go") return "TAP!";
    if (reactionState === "too-early") return "TOO EARLY — RETRY";
    return "TAP TO BEGIN";
  };

  const ld = result ? LEVEL_DATA[result.level] : null;

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <div className="scanline" />
        <div className="header">
          <div className="logo-mark">⬡</div>
          <div className="header-title">
            <h1>Clearcheck</h1>
            <p>BIOMETRIC IMPAIRMENT MONITOR</p>
          </div>
        </div>

        {!showResult ? (
          <>
            <div className="tabs">
              <button className={`tab ${tab === "metrics" ? "active" : ""}`} onClick={() => setTab("metrics")}>Metrics</button>
              <button className={`tab ${tab === "reaction" ? "active" : ""}`} onClick={() => setTab("reaction")}>
                Reaction {reactionResults.length > 0 && `(${reactionResults.length})`}
              </button>
            </div>

            <div className="tab-content">
              {tab === "metrics" && (
                <>
                  <div className="watch-badge">
                    <div className="watch-dot" />
                    ENTER FROM WATCH / HEALTH APP
                  </div>
                  <div className="section-label">// biometric inputs</div>
                  {[
                    { icon: "♥", label: "Heart Rate", hint: "Normal: 60–90 bpm", val: hr, set: setHr, unit: "bpm", min: 30, max: 220 },
                    { icon: "〜", label: "Heart Rate Variability", hint: "Healthy: 40+ ms", val: hrv, set: setHrv, unit: "ms", min: 1, max: 200 },
                    { icon: "○", label: "Blood Oxygen", hint: "Normal: 97–100%", val: spo2, set: setSpo2, unit: "%", min: 70, max: 100 },
                  ].map((m) => (
                    <div className="metric-row" key={m.label}>
                      <div className="metric-icon">{m.icon}</div>
                      <div className="metric-info">
                        <div className="metric-name">{m.label}</div>
                        <div className="metric-hint">{m.hint}</div>
                      </div>
                      <input
                        className="metric-input"
                        type="number"
                        value={m.val}
                        placeholder="—"
                        min={m.min}
                        max={m.max}
                        onChange={(e) => m.set(e.target.value)}
                      />
                      <span className="metric-unit">{m.unit}</span>
                    </div>
                  ))}
                  <button className="analyze-btn" disabled={!canAnalyze} onClick={analyze}>
                    Analyze
                  </button>
                  <div className="disclaimer">
                    ⚠ For informational purposes only. Not a medical device. Always use judgment — when in doubt, don't drive.
                  </div>
                </>
              )}

              {tab === "reaction" && (
                <div className="reaction-area">
                  <div className="section-label">// tap reaction test — do 3–5 rounds</div>
                  <button
                    className={`reaction-btn ${reactionState === "idle" || reactionState === "done" ? "waiting" : reactionState}`}
                    onClick={handleReactionTap}
                  >
                    {btnLabel()}
                    {reactionState === "done" && reactionMs && (
                      <div style={{ fontSize: 32, marginTop: 8, fontFamily: "'Share Tech Mono',monospace" }}>
                        {reactionMs}ms
                      </div>
                    )}
                  </button>
                  {reactionResults.length > 0 && (
                    <>
                      <div className="results-list" style={{ justifyContent: "center" }}>
                        {reactionResults.map((r, i) => (
                          <div className="result-chip" key={i}>{r}ms</div>
                        ))}
                      </div>
                      <div style={{ marginTop: 14, fontFamily: "'Share Tech Mono',monospace", fontSize: 13, color: "#aab", letterSpacing: 1 }}>
                        AVG: <span style={{ color: statusColor(scoreReaction(avgReaction)), fontWeight: 700, fontSize: 18 }}>{avgReaction}ms</span>
                      </div>
                    </>
                  )}
                  <button className="analyze-btn" style={{ marginTop: 28 }} disabled={!canAnalyze} onClick={analyze}>
                    Analyze
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="result-screen">
            <div className="traffic-light" style={{ background: ld.bg }}>
              <div className="light-housing">
                <div className={`bulb ${result.level === "red" ? "lit-red" : "dim"}`} />
                <div className={`bulb ${result.level === "yellow" ? "lit-yellow" : "dim"}`} />
                <div className={`bulb ${result.level === "green" ? "lit-green" : "dim"}`} />
              </div>
              <div className="result-label" style={{ color: ld.color }}>{ld.label}</div>
              <div className="result-sub">{ld.sub}</div>
            </div>

            <div className="result-tip" style={{ background: ld.bg, color: ld.color }}>{ld.tip}</div>

            <div style={{ marginTop: 16 }}>
              <div className="section-label">// impairment score</div>
              <div className="score-bar-track">
                <div
                  className="score-bar-fill"
                  style={{
                    width: `${result.score * 100}%`,
                    background: statusColor(result.score),
                  }}
                />
              </div>
              <div className="score-bar-label">
                <span>CLEAR</span><span>CAUTION</span><span>IMPAIRED</span>
              </div>
            </div>

            <div className="breakdown-grid">
              {[
                { label: "HR", value: result.hr ? `${result.hr} bpm` : "—", score: result.hr ? scoreHR(result.hr) : null },
                { label: "HRV", value: result.hrv ? `${result.hrv} ms` : "—", score: result.hrv ? scoreHRV(result.hrv) : null },
                { label: "SpO2", value: result.spo2 ? `${result.spo2}%` : "—", score: result.spo2 ? scoreSpO2(result.spo2) : null },
                { label: "REACTION", value: result.reaction ? `${result.reaction} ms` : "—", score: result.reaction ? scoreReaction(result.reaction) : null },
              ].map((c) => {
                const st = c.score !== null ? metricStatus(c.score) : { label: "NO DATA", color: "var(--muted)" };
                return (
                  <div className="breakdown-cell" key={c.label}>
                    <div className="breakdown-cell-name">{c.label}</div>
                    <div className="breakdown-cell-val">{c.value}</div>
                    <div className="breakdown-cell-status" style={{ color: st.color }}>{st.label}</div>
                  </div>
                );
              })}
            </div>

            <button className="retest-btn" onClick={reset}>↺ Retest</button>
            <div className="disclaimer">
              ⚠ Not a medical device. Based on biometric proxies only. Cannot detect all substances. Always err on the side of caution.
            </div>
          </div>
        )}
      </div>
    </>
  );
}
