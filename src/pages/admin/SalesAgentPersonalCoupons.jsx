import React, { useEffect, useState } from "react";
import { importPersonalCoupons, fetchPersonalCoupons } from "../../utils/api";

const SalesAgentPersonalCoupons = () => {
  const [file, setFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState("");
  const [importResult, setImportResult] = useState(null);

  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  const loadAssignments = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await fetchPersonalCoupons();
      setAssignments(data.assignments || []);
    } catch (err) {
      setLoadError(err.response?.data?.message || "Failed to load assignments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssignments();
  }, []);

  const handleImport = async (e) => {
    e.preventDefault();
    if (!file) return;
    setImporting(true);
    setImportError("");
    setImportResult(null);

    const Papa = await import("papaparse");
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const rows = results.data.map((row) => ({
          identifier: (row.identifier || "").trim(),
          couponCode: (row.couponCode || "").trim(),
          couponType: (row.couponType || "").trim(),
          couponValue: row.couponValue,
          expiresAt: row.expiresAt || null,
          note: row.note || null,
        }));

        try {
          const data = await importPersonalCoupons(rows);
          setImportResult(data);
          await loadAssignments();
        } catch (err) {
          setImportError(err.response?.data?.message || "Failed to import coupons.");
        } finally {
          setImporting(false);
        }
      },
      error: (err) => {
        setImportError(err.message || "Failed to parse CSV.");
        setImporting(false);
      },
    });
  };

  return (
    <div className="p-6 md:p-10">
      <h1 className="font-bold mb-2">WhatsApp Sales Agent — Personal Coupons</h1>
      <p className="text-sm text-gray-500 mb-6">
        Bulk-import per-user coupon codes (e.g. for iOS distribution, where codes are assigned individually rather than
        shared publicly). Each row creates a real, single-use coupon plus an assignment to a phone number or email — the
        AI will mention it only when that specific person messages in.
      </p>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6 space-y-4">
        <h2 className="font-semibold text-[#35095E]">Import CSV</h2>
        <p className="text-xs text-gray-500">
          Columns: <code>identifier</code> (phone or email), <code>couponCode</code>, <code>couponType</code>{" "}
          (<code>percentage</code> or a flat amount type), <code>couponValue</code>, optional <code>expiresAt</code>{" "}
          (e.g. 2026-12-31), optional <code>note</code>.
        </p>
        <form onSubmit={handleImport} className="flex flex-wrap gap-3 items-end">
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="text-sm"
          />
          <button type="submit" className="btn disabled:opacity-40 disabled:cursor-not-allowed" disabled={!file || importing}>
            {importing ? "Importing…" : "Import"}
          </button>
        </form>

        {importError && (
          <div className="p-3 rounded-lg bg-red-100 text-red-800 border border-red-200 text-sm">{importError}</div>
        )}

        {importResult && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-gray-700">
              Created: {importResult.createdCount} · Failed: {importResult.failedCount}
            </p>
            <div className="border-2 border-gray-100 rounded-lg overflow-hidden max-h-64 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left text-xs text-gray-500 uppercase">
                  <tr>
                    <th className="px-4 py-2">Identifier</th>
                    <th className="px-4 py-2">Status</th>
                    <th className="px-4 py-2">Detail</th>
                  </tr>
                </thead>
                <tbody>
                  {importResult.results.map((r, i) => (
                    <tr key={i} className="border-t border-gray-100">
                      <td className="px-4 py-2">{r.identifier}</td>
                      <td className="px-4 py-2">{r.status}</td>
                      <td className="px-4 py-2 text-gray-500">{r.error || r.couponCode || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-[#35095E]">Existing assignments</h2>
        </div>
        {loadError && (
          <div className="p-4 text-sm text-red-700">{loadError}</div>
        )}
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs text-gray-500 uppercase">
            <tr>
              <th className="px-4 py-3">Identifier</th>
              <th className="px-4 py-3">Coupon</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Value</th>
              <th className="px-4 py-3">Used</th>
              <th className="px-4 py-3">Expires</th>
              <th className="px-4 py-3">Created</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">Loading…</td></tr>
            ) : assignments.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No assignments yet.</td></tr>
            ) : (
              assignments.map((a) => (
                <tr key={a.id} className="border-t border-gray-100">
                  <td className="px-4 py-3 font-semibold text-[#35095E]">{a.identifier}</td>
                  <td className="px-4 py-3">{a.couponCode}</td>
                  <td className="px-4 py-3">{a.couponType}</td>
                  <td className="px-4 py-3">{a.couponValue}</td>
                  <td className="px-4 py-3">{a.couponUsedCount}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {a.couponExpiresAt ? new Date(a.couponExpiresAt).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{new Date(a.createdAt).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SalesAgentPersonalCoupons;
