import React, { useEffect, useState } from "react";
import {
  fetchSalesKnowledgeBase,
  updateSalesKnowledgeBase,
  fetchSalesRules,
  createSalesRule,
  deleteSalesRule,
} from "../../utils/api";

const SalesAgentKnowledgeBase = () => {
  const [content, setContent] = useState("");
  const [originalContent, setOriginalContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const [rules, setRules] = useState([]);
  const [rulesLoading, setRulesLoading] = useState(true);
  const [rulesError, setRulesError] = useState("");
  const [newRuleText, setNewRuleText] = useState("");
  const [addingRule, setAddingRule] = useState(false);
  const [deletingRuleId, setDeletingRuleId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchSalesKnowledgeBase();
      setContent(data.content || "");
      setOriginalContent(data.content || "");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load knowledge base.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const loadRules = async () => {
    setRulesLoading(true);
    setRulesError("");
    try {
      const data = await fetchSalesRules();
      setRules(data.rules || []);
    } catch (err) {
      setRulesError(err.response?.data?.message || "Failed to load rules.");
    } finally {
      setRulesLoading(false);
    }
  };

  useEffect(() => {
    loadRules();
  }, []);

  const handleAddRule = async (e) => {
    e.preventDefault();
    if (!newRuleText.trim()) return;
    setAddingRule(true);
    setRulesError("");
    try {
      await createSalesRule(newRuleText.trim());
      setNewRuleText("");
      await loadRules();
    } catch (err) {
      setRulesError(err.response?.data?.message || "Failed to add rule.");
    } finally {
      setAddingRule(false);
    }
  };

  const handleDeleteRule = async (id) => {
    setDeletingRuleId(id);
    setRulesError("");
    try {
      await deleteSalesRule(id);
      await loadRules();
    } catch (err) {
      setRulesError(err.response?.data?.message || "Failed to delete rule.");
    } finally {
      setDeletingRuleId(null);
    }
  };

  const handleSave = async () => {
    if (!content.trim()) return;
    setSaving(true);
    setSaveMessage("");
    setError("");
    try {
      const data = await updateSalesKnowledgeBase(content);
      setContent(data.content || content);
      setOriginalContent(data.content || content);
      setSaveMessage("Saved — the AI will use this on its next reply.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save knowledge base.");
    } finally {
      setSaving(false);
    }
  };

  const dirty = content !== originalContent;

  return (
    <div className="p-6 md:p-10">
      <h1 className="font-bold mb-2">WhatsApp Sales Agent — Knowledge Base</h1>
      <p className="text-sm text-gray-500 mb-6">
        This is the business brain the AI reads before every reply — identity, value points, sales technique, objection
        patterns, and guardrails. Edits take effect on the AI's next reply, no redeploy needed.
      </p>

      {error && (
        <div className="p-4 mb-6 rounded-lg bg-red-100 text-red-800 border border-red-200">{error}</div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6 mb-6 space-y-4">
        <div>
          <h2 className="font-semibold text-[#35095E]">Quick Rules</h2>
          <p className="text-xs text-gray-500 mt-1">
            Short one-line rules the AI must follow — appended to its instructions automatically, and take priority over
            the knowledge base below if they ever conflict. For anything longer than a line, edit the knowledge base
            directly instead.
          </p>
        </div>

        {rulesError && (
          <div className="p-3 rounded-lg bg-red-100 text-red-800 border border-red-200 text-sm">{rulesError}</div>
        )}

        <form onSubmit={handleAddRule} className="flex flex-wrap gap-3 items-end">
          <input
            type="text"
            value={newRuleText}
            onChange={(e) => setNewRuleText(e.target.value)}
            placeholder="e.g. Never mention refunds unless the user asks first"
            className="flex-1 min-w-[280px] border-2 border-[#282C35] rounded-lg px-3 py-2 text-sm focus:border-[#51216E] focus:ring-2 focus:ring-purple-200 outline-none"
          />
          <button type="submit" className="btn disabled:opacity-40 disabled:cursor-not-allowed" disabled={!newRuleText.trim() || addingRule}>
            {addingRule ? "Adding…" : "Add rule"}
          </button>
        </form>

        {rulesLoading ? (
          <p className="text-sm text-gray-400">Loading…</p>
        ) : rules.length === 0 ? (
          <p className="text-sm text-gray-400">No quick rules yet.</p>
        ) : (
          <div className="border-2 border-gray-100 rounded-lg divide-y">
            {rules.map((rule) => (
              <div key={rule.id} className="flex items-center justify-between px-4 py-2 text-sm gap-4">
                <span>{rule.text}</span>
                <button
                  type="button"
                  className="text-xs text-gray-400 hover:text-red-600 flex-shrink-0"
                  onClick={() => handleDeleteRule(rule.id)}
                  disabled={deletingRuleId === rule.id}
                >
                  {deletingRuleId === rule.id ? "Removing…" : "Remove"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
        {loading ? (
          <p className="text-gray-400 text-sm">Loading…</p>
        ) : (
          <>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={28}
              className="w-full border-2 border-[#282C35] rounded-lg px-4 py-3 text-sm font-mono focus:border-[#51216E] focus:ring-2 focus:ring-purple-200 outline-none"
              spellCheck={false}
            />
            <div className="flex items-center gap-4">
              <button
                type="button"
                className="btn disabled:opacity-40 disabled:cursor-not-allowed"
                onClick={handleSave}
                disabled={!dirty || !content.trim() || saving}
              >
                {saving ? "Saving…" : "Save"}
              </button>
              {dirty && !saving && <span className="text-xs text-yellow-600">Unsaved changes</span>}
              {saveMessage && !dirty && <span className="text-xs text-green-700">{saveMessage}</span>}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SalesAgentKnowledgeBase;
