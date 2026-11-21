import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchNotificationCampaigns, fetchLegacyNotificationHistory } from "../../utils/api";

const PAGE_SIZE = 20;

const PLATFORM_FILTERS = [
    { value: "", label: "All" },
    { value: "ALL", label: "All Devices" },
    { value: "ANDROID", label: "Android" },
    { value: "IOS", label: "iOS" },
];

const PLATFORM_BADGE = {
    ALL: { label: "All Devices", className: "bg-purple-100 text-[#51216E]" },
    ANDROID: { label: "Android", className: "bg-green-100 text-green-800" },
    IOS: { label: "iOS", className: "bg-blue-100 text-blue-800" },
};

const formatDate = (value) =>
    new Date(value).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });

const percent = (part, whole) => (whole > 0 ? `${Math.round((part / whole) * 100)}%` : "—");

const Stat = ({ label, value, sub, className = "text-[#35095E]" }) => (
    <div className="min-w-[90px]">
        <p className="text-xs text-gray-500">{label}</p>
        <p className={`font-bold ${className}`}>
            {value}
            {sub && <span className="text-xs font-normal text-gray-400 ml-1">{sub}</span>}
        </p>
    </div>
);

const MessageBlock = ({ item }) => (
    <div className="flex gap-4 min-w-0">
        {item.imageUrl && (
            <img src={item.imageUrl} alt="" className="w-16 h-16 rounded-lg object-cover border border-purple-200 flex-shrink-0" />
        )}
        <div className="min-w-0">
            <p className="font-bold text-gray-900 break-words">{item.title}</p>
            <p className="text-sm text-gray-700 whitespace-pre-line break-words line-clamp-3">{item.message}</p>
            {item.deepLinkScreen && (
                <p className="text-xs text-gray-500 mt-1">Opens: <code className="bg-gray-100 px-1.5 py-0.5 rounded">{item.deepLinkScreen}</code></p>
            )}
        </div>
    </div>
);

const Pager = ({ page, hasMore, onChange, loading }) => (
    <div className="flex justify-end items-center gap-3 mt-4">
        <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => onChange(page - 1)}
            className="px-4 py-2 border-2 border-[#51216E] text-[#51216E] rounded-lg font-medium disabled:opacity-40 disabled:cursor-not-allowed"
        >
            Previous
        </button>
        <span className="text-sm text-gray-600">Page {page}</span>
        <button
            type="button"
            disabled={!hasMore || loading}
            onClick={() => onChange(page + 1)}
            className="px-4 py-2 border-2 border-[#51216E] text-[#51216E] rounded-lg font-medium disabled:opacity-40 disabled:cursor-not-allowed"
        >
            Next
        </button>
    </div>
);

const NotificationHistory = () => {
    const [tab, setTab] = useState("campaigns"); // 'campaigns' | 'legacy'
    const [platformFilter, setPlatformFilter] = useState("");
    const [page, setPage] = useState(1);
    const [data, setData] = useState({ items: [], total: null, hasMore: false });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError("");
        const request = tab === "campaigns"
            ? fetchNotificationCampaigns({ page, limit: PAGE_SIZE, platform: platformFilter || undefined })
                .then((r) => ({ items: r.campaigns, total: r.total, hasMore: page * PAGE_SIZE < r.total }))
            : fetchLegacyNotificationHistory({ page, limit: PAGE_SIZE })
                .then((r) => ({ items: r.items, total: null, hasMore: r.hasMore }));
        request
            .then((r) => { if (!cancelled) setData(r); })
            .catch((e) => { if (!cancelled) setError(e.response?.data?.message || "Failed to load notification history."); })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, [tab, platformFilter, page]);

    const switchTab = (next) => {
        setTab(next);
        setPage(1);
    };

    return (
        <div className="p-6 md:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <h1 className="font-bold">Notification History</h1>
                <Link
                    to="/admin/send-notification"
                    className="px-4 py-2 bg-[#51216E] hover:bg-[#35095E] text-white rounded-lg font-medium transition-all"
                >
                    Send New Notification
                </Link>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex gap-2">
                        {[
                            { value: "campaigns", label: "Sent Notifications" },
                            { value: "legacy", label: "Older (before tracking)" },
                        ].map((t) => (
                            <button
                                key={t.value}
                                type="button"
                                onClick={() => switchTab(t.value)}
                                className={`px-4 py-2 rounded-lg font-medium border-2 transition-all ${tab === t.value
                                    ? "bg-[#51216E] border-[#51216E] text-white"
                                    : "border-gray-200 text-[#35095E] hover:border-[#51216E]"
                                    }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    {tab === "campaigns" && (
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-500">Platform:</span>
                            <select
                                className="px-3 py-2 border-2 border-[#282C35] rounded-lg bg-white outline-none focus:border-[#51216E]"
                                value={platformFilter}
                                onChange={(e) => { setPlatformFilter(e.target.value); setPage(1); }}
                            >
                                {PLATFORM_FILTERS.map((f) => (
                                    <option key={f.value} value={f.value}>{f.label}</option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>

                {tab === "legacy" && (
                    <p className="text-xs text-gray-500">
                        Sends made before history tracking was added, grouped by message and minute sent. Delivery breakdown and platform weren't recorded for these. The title shown is one recipient's personalized copy.
                    </p>
                )}
                {tab === "campaigns" && data.total != null && (
                    <p className="text-sm text-gray-500">{data.total} notification{data.total !== 1 ? "s" : ""} sent</p>
                )}

                {error && (
                    <div className="p-4 rounded-lg bg-red-100 text-red-800 border border-red-200">{error}</div>
                )}

                {loading && data.items.length === 0 && <p className="text-gray-500">Loading…</p>}
                {!loading && !error && data.items.length === 0 && (
                    <p className="text-gray-500">No notifications found.</p>
                )}

                <div className={`space-y-4 ${loading ? "opacity-60" : ""}`}>
                    {data.items.map((item) =>
                        tab === "campaigns" ? (
                            <div key={item.id} className="border-2 border-gray-100 rounded-lg p-4 space-y-3">
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                    <span className={`px-2 py-0.5 rounded-full font-semibold ${PLATFORM_BADGE[item.platform]?.className || "bg-gray-100"}`}>
                                        {PLATFORM_BADGE[item.platform]?.label || item.platform}
                                    </span>
                                    <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">{item.audience}</span>
                                    {item.forceResend && (
                                        <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700">Resend anyway</span>
                                    )}
                                    <span className="text-gray-500 ml-auto">{formatDate(item.createdAt)}</span>
                                </div>
                                <MessageBlock item={item} />
                                <div className="flex flex-wrap gap-x-6 gap-y-2 pt-3 border-t border-gray-100">
                                    <Stat label="Recipients" value={item.totalUsers} />
                                    <Stat label="Delivered" value={item.delivered} sub={percent(item.delivered, item.totalUsers)} className="text-green-700" />
                                    <Stat label="Read in app" value={item.readCount} sub={percent(item.readCount, item.totalUsers)} />
                                    <Stat label="No device" value={item.noToken} className="text-gray-700" />
                                    <Stat label="Stale token" value={item.invalidToken} className="text-gray-700" />
                                    <Stat label="Failed" value={item.failedOther} className={item.failedOther ? "text-red-700" : "text-gray-700"} />
                                    {item.skippedAlreadyNotified > 0 && (
                                        <Stat label="Skipped (dup)" value={item.skippedAlreadyNotified} className="text-gray-700" />
                                    )}
                                    {item.skippedOtherPlatform > 0 && (
                                        <Stat label="Other platform" value={item.skippedOtherPlatform} className="text-gray-700" />
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div key={item.id} className="border-2 border-gray-100 rounded-lg p-4 space-y-3">
                                <div className="flex text-xs">
                                    <span className="text-gray-500 ml-auto">{formatDate(item.createdAt)}</span>
                                </div>
                                <MessageBlock item={item} />
                                <div className="flex flex-wrap gap-x-6 gap-y-2 pt-3 border-t border-gray-100">
                                    <Stat label="Recipients" value={item.totalUsers} />
                                    <Stat label="Read in app" value={item.readCount} sub={percent(item.readCount, item.totalUsers)} />
                                </div>
                            </div>
                        )
                    )}
                </div>

                <Pager page={page} hasMore={data.hasMore} onChange={setPage} loading={loading} />
            </div>
        </div>
    );
};

export default NotificationHistory;
