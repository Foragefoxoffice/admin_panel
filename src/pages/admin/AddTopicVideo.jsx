import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    fetchPortions,
    fetchSubjectsByPortions,
    fetchChaptersBySubject,
    fetchChapterTopics,
    fetchTopicVideoByTopic,
    saveTopicVideo,
} from "../../utils/api";
import { parseYoutubeId, youtubeEmbedUrl } from "../../utils/youtube";

const selectClass =
    "w-full px-4 py-3 border-2 border-[#282C35] rounded-lg bg-white outline-none focus:border-[#51216E] disabled:opacity-50";
const inputClass = selectClass;

const AddTopicVideo = () => {
    const [portions, setPortions] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [chapters, setChapters] = useState([]);
    const [topics, setTopics] = useState([]);

    const [portionId, setPortionId] = useState("");
    const [subjectId, setSubjectId] = useState("");
    const [chapterId, setChapterId] = useState("");
    const [topicId, setTopicId] = useState("");

    const [existing, setExisting] = useState(null); // current video for the selected topic
    const [title, setTitle] = useState("");
    const [youtubeUrl, setYoutubeUrl] = useState("");
    const [isPremium, setIsPremium] = useState(true);
    const [saving, setSaving] = useState(false);
    const [status, setStatus] = useState(null); // { type: 'success' | 'error', text }

    const youtubeId = parseYoutubeId(youtubeUrl);
    const topicName = topics.find((t) => String(t.id) === String(topicId))?.name || "";

    useEffect(() => {
        fetchPortions().then((d) => setPortions(Array.isArray(d) ? d : [])).catch(() => setPortions([]));
    }, []);

    useEffect(() => {
        setSubjects([]); setSubjectId("");
        if (portionId) fetchSubjectsByPortions(portionId).then((d) => setSubjects(Array.isArray(d) ? d : [])).catch(() => {});
    }, [portionId]);

    useEffect(() => {
        setChapters([]); setChapterId("");
        if (subjectId) fetchChaptersBySubject(subjectId).then((d) => setChapters(Array.isArray(d) ? d : [])).catch(() => {});
    }, [subjectId]);

    useEffect(() => {
        setTopics([]); setTopicId("");
        if (chapterId) fetchChapterTopics(chapterId).then((d) => setTopics(Array.isArray(d) ? d : [])).catch(() => {});
    }, [chapterId]);

    // Load the topic's current video so the admin knows they're replacing it
    useEffect(() => {
        setExisting(null);
        setStatus(null);
        if (!topicId) return;
        let cancelled = false;
        fetchTopicVideoByTopic(topicId)
            .then((video) => {
                if (cancelled) return;
                setExisting(video);
                setTitle(video?.title || "");
                setYoutubeUrl(video?.youtubeUrl || "");
                setIsPremium(video ? video.isPremium : true);
            })
            .catch(() => {});
        return () => { cancelled = true; };
    }, [topicId]);

    const handleSave = async (e) => {
        e.preventDefault();
        setStatus(null);
        if (!topicId) return setStatus({ type: "error", text: "Select a topic." });
        if (!youtubeId) return setStatus({ type: "error", text: "Enter a valid YouTube video link." });
        if (existing && !window.confirm(`"${topicName}" already has a video. Replace it?`)) return;

        setSaving(true);
        try {
            const res = await saveTopicVideo({ topicId: Number(topicId), title: title.trim(), youtubeUrl, isPremium });
            setExisting(res.video);
            setTitle(res.video.title);
            setYoutubeUrl(res.video.youtubeUrl);
            setStatus({ type: "success", text: res.message });
        } catch (err) {
            setStatus({ type: "error", text: err.response?.data?.message || "Failed to save video." });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="p-6 md:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <h1 className="font-bold">🎬 Add Topic Video</h1>
                <Link
                    to="/admin/topic-videos"
                    className="px-4 py-2 border-2 border-[#51216E] text-[#51216E] rounded-lg font-medium"
                >
                    View All Videos
                </Link>
            </div>

            <form onSubmit={handleSave} className="bg-white rounded-lg shadow-md p-6 grid gap-6 lg:grid-cols-2">
                <div className="space-y-4">
                    <select className={selectClass} value={portionId} onChange={(e) => setPortionId(e.target.value)}>
                        <option value="">Select Portion</option>
                        {portions.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <select className={selectClass} value={subjectId} onChange={(e) => setSubjectId(e.target.value)} disabled={!portionId}>
                        <option value="">Select Subject</option>
                        {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    <select className={selectClass} value={chapterId} onChange={(e) => setChapterId(e.target.value)} disabled={!subjectId}>
                        <option value="">Select Chapter</option>
                        {chapters.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <select className={selectClass} value={topicId} onChange={(e) => setTopicId(e.target.value)} disabled={!chapterId}>
                        <option value="">Select Topic</option>
                        {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>

                    {topicId && existing && (
                        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
                            This topic already has a video. Saving will replace it.
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">YouTube link</label>
                        <input
                            className={inputClass}
                            placeholder="https://youtu.be/... or https://www.youtube.com/watch?v=..."
                            value={youtubeUrl}
                            onChange={(e) => setYoutubeUrl(e.target.value)}
                            disabled={!topicId}
                        />
                        {youtubeUrl && !youtubeId && (
                            <p className="text-xs text-red-600 mt-1">Not a valid YouTube video link.</p>
                        )}
                        <p className="text-xs text-gray-500 mt-1">Unlisted videos work. Private videos won't play in the app.</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Title (optional)</label>
                        <input
                            className={inputClass}
                            placeholder={topicName || "Defaults to the topic name"}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            disabled={!topicId}
                        />
                    </div>

                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                        <input
                            type="checkbox"
                            className="w-4 h-4 accent-[#51216E]"
                            checked={isPremium}
                            onChange={(e) => setIsPremium(e.target.checked)}
                            disabled={!topicId}
                        />
                        Premium only
                    </label>

                    <button
                        type="submit"
                        disabled={saving || !topicId || !youtubeId}
                        className="w-full px-4 py-3 bg-[#51216E] hover:bg-[#35095E] text-white rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {saving ? "Saving…" : existing ? "Replace Video" : "Save Video"}
                    </button>

                    {status && (
                        <div className={`p-3 rounded-lg border ${status.type === "success"
                            ? "bg-green-100 text-green-800 border-green-200"
                            : "bg-red-100 text-red-800 border-red-200"}`}
                        >
                            {status.text}
                        </div>
                    )}
                </div>

                <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Preview</p>
                    {youtubeId ? (
                        <div className="aspect-video w-full rounded-lg overflow-hidden bg-black">
                            <iframe
                                key={youtubeId}
                                src={youtubeEmbedUrl(youtubeId)}
                                title="YouTube preview"
                                className="w-full h-full"
                                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        </div>
                    ) : (
                        <div className="aspect-video w-full rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center text-gray-400 text-sm">
                            Paste a YouTube link to preview
                        </div>
                    )}
                </div>
            </form>
        </div>
    );
};

export default AddTopicVideo;
