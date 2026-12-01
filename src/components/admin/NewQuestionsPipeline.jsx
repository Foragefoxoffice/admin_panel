import React, { useEffect, useRef, useState } from "react";
import {
  startNewQuestionsPipeline,
  stopNewQuestionsPipeline,
  fetchNewQuestionsPipelineStatus,
} from "../../utils/api";

// One click per source: extract keywords -> translate new keywords to Hindi
// -> translate questions to Hindi -> link Hindi keywords. Every step is
// resumable server-side, so Stop / errors lose nothing — Run again resumes.
const SOURCES = [
  { key: "practice", title: "Practice Questions" },
  { key: "test_series", title: "Test Series Questions" },
];

const fmt = (n) => (n == null ? "—" : Number(n).toLocaleString("en-IN"));

const NewQuestionsPipeline = () => {
  const [status, setStatus] = useState(null);
  const [offpeakOnly, setOffpeakOnly] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pollRef = useRef(null);

  const load = async () => {
    try {
      const data = await fetchNewQuestionsPipelineStatus();
      setStatus(data);
      setError("");
      return data;
    } catch (e) {
      setError(e.response?.data?.message || "Couldn't load pipeline status.");
      return null;
    }
  };

  useEffect(() => {
    load();
    return () => clearInterval(pollRef.current);
  }, []);

  const running = !!status?.pipeline?.running;

  // Poll every 5s while running; once more when it finishes for final counts.
  useEffect(() => {
    clearInterval(pollRef.current);
    if (running) {
      pollRef.current = setInterval(load, 5000);
    }
    return () => clearInterval(pollRef.current);
  }, [running]);

  const handleStart = async (source) => {
    setBusy(true);
    setError("");
    try {
      await startNewQuestionsPipeline(source, offpeakOnly);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || "Couldn't start.");
    } finally {
      setBusy(false);
    }
  };

  const handleStop = async () => {
    setBusy(true);
    try {
      await stopNewQuestionsPipeline();
      await load();
    } finally {
      setBusy(false);
    }
  };

  const p = status?.pipeline;
  const pending = status?.pending;
  const spent =
    p?.startBalance != null && p?.balance != null ? Math.max(0, p.startBalance - p.balance) : null;
  const stepIndex = p?.steps?.findIndex((s) => s.key === p.step) ?? -1;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8 border-2 border-[#51216E]/20">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-1">
        <h3 className="font-bold text-[#35095E] text-lg">Process New Questions (one click)</h3>
        <label className="flex items-center gap-2 text-sm text-gray-600 select-none">
          <input
            type="checkbox"
            checked={offpeakOnly}
            onChange={(e) => setOffpeakOnly(e.target.checked)}
            disabled={running}
            className="w-4 h-4 accent-[#51216E]"
          />
          Half-price hours only (waits during DeepSeek peak)
        </label>
      </div>
      <p className="text-sm text-gray-500 mb-5">
        Extracts keywords for newly added questions, translates new keywords to Hindi, translates the questions to
        Hindi, then links the Hindi keywords so they highlight in the app. Safe to stop and run again any time.
      </p>

      {error && <div className="p-3 mb-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>}

      <div className="grid md:grid-cols-2 gap-4 mb-5">
        {SOURCES.map(({ key, title }) => {
          const pend = pending?.[key];
          const thisRunning = running && p?.source === key;
          const upToDate = pend && pend.needKeywords === 0 && pend.needTranslation === 0 && pending?.termsNeedHindi === 0;
          return (
            <div key={key} className={`rounded-lg p-4 border ${thisRunning ? "border-[#51216E] bg-purple-50" : "border-gray-200 bg-gray-50"}`}>
              <p className="font-semibold text-[#35095E] mb-3">{title}</p>
              <div className="grid grid-cols-2 gap-2 mb-4 text-center">
                <div className="bg-white rounded-md p-2">
                  <p className="text-xl font-bold text-[#35095E]">{fmt(pend?.needKeywords)}</p>
                  <p className="text-[11px] text-gray-500">need keywords</p>
                </div>
                <div className="bg-white rounded-md p-2">
                  <p className="text-xl font-bold text-[#35095E]">{fmt(pend?.needTranslation)}</p>
                  <p className="text-[11px] text-gray-500">need Hindi translation</p>
                </div>
              </div>
              {upToDate && !thisRunning ? (
                <p className="text-sm text-emerald-700 font-semibold text-center py-2">✓ Up to date</p>
              ) : (
                <button
                  onClick={() => handleStart(key)}
                  disabled={busy || running}
                  className="btn w-full disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {thisRunning ? "Processing…" : "Extract & Translate"}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-xs text-gray-500 mb-4">
        Keywords waiting for Hindi (shared by both): <span className="font-semibold">{fmt(pending?.termsNeedHindi)}</span>
      </p>

      {p?.source && (
        <div className="rounded-lg border border-gray-200 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <p className="text-sm font-semibold text-[#35095E]">
              {p.source === "test_series" ? "Test Series" : "Practice"} —{" "}
              {running
                ? p.waitingForOffpeak
                  ? "waiting for half-price hours"
                  : p.stepLabel || "starting…"
                : p.outcome === "completed"
                ? "finished"
                : p.outcome === "stopped"
                ? "stopped"
                : p.outcome === "failed"
                ? "failed"
                : ""}
            </p>
            {running && (
              <button
                onClick={handleStop}
                disabled={busy || p.stopRequested}
                className="text-sm px-4 py-1.5 rounded-lg border-2 border-red-300 text-red-600 font-semibold hover:bg-red-50 disabled:opacity-50"
              >
                {p.stopRequested ? "Stopping…" : "Stop"}
              </button>
            )}
          </div>

          <ol className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
            {(p.steps || []).map((s, i) => {
              const done = p.outcome === "completed" || i < stepIndex;
              const current = running && i === stepIndex;
              return (
                <li
                  key={s.key}
                  className={`text-xs rounded-md px-2 py-2 border ${
                    done
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : current
                      ? "bg-purple-50 border-[#51216E] text-[#35095E] font-semibold"
                      : "bg-white border-gray-200 text-gray-400"
                  }`}
                >
                  {done ? "✓ " : current ? "● " : `${i + 1}. `}
                  {s.label}
                </li>
              );
            })}
          </ol>

          {p.outcome === "failed" && p.error && (
            <div className="p-3 mb-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{p.error}</div>
          )}

          <p className="text-xs text-gray-500">
            DeepSeek balance: <span className="font-semibold">{p.balance != null ? `$${p.balance.toFixed(2)}` : "—"}</span>
            {spent != null && (
              <>
                {" "}· spent this run: <span className="font-semibold">${spent.toFixed(2)}</span>
              </>
            )}
            <span className="text-gray-400"> (DeepSeek's balance lags a minute or two)</span>
          </p>

          {p.log?.length > 0 && (
            <details className="mt-3">
              <summary className="text-xs text-gray-500 cursor-pointer">Activity log</summary>
              <pre className="mt-2 text-[11px] bg-gray-50 rounded p-2 max-h-48 overflow-auto whitespace-pre-wrap">
                {p.log.slice().reverse().join("\n")}
              </pre>
            </details>
          )}
        </div>
      )}
    </div>
  );
};

export default NewQuestionsPipeline;
