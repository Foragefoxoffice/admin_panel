import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    fetchSubjects,
    fetchChaptersBySubject,
    fetchTopicVideos,
    updateTopicVideo,
    deleteTopicVideo,
} from "../../utils/api";
import { parseYoutubeId } from "../../utils/youtube";

const selectClass = "w-full px-4 py-3 border-2 border-[#282C35] rounded-lg bg-white outline-none focus:border-[#51216E]";

const TopicVideos = () => {
    const [subjects, setSubjects] = useState([]);
    const [chapters, setChapters] = useState([]);
    const [subjectId, setSubjectId] = useState("");
    const [chapterId, setChapterId] = useState("");
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [editing, setEditing] = useState(null); // { id, title, youtubeUrl }
    const [busyId, setBusyId] = useState(null);

    const load = async (filters = {}) => {
        setLoading(true);
        setError("");
        try {
            setVideos(await fetchTopicVideos(filters));
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load videos.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        fetchSubjects().then((d) => setSubjects(Array.isArray(d) ? d : [])).catch(() => {});
    }, []);

    useEffect(() => {
        setChapters([]);
        setChapterId("");
        if (subjectId) fetchChaptersBySubject(subjectId).then((d) => setChapters(Array.isArray(d) ? d : [])).catch(() => {});
    }, [subjectId]);

    const applyFilter = () => load({ subjectId, chapterId });

    const replaceRow = (video) => setVideos((list) => list.map((v) => (v.id === video.id ? video : v)));

    const togglePremium = async (video) => {
        setBusyId(video.id);
        try {
            replaceRow(await updateTopicVideo(video.id, { isPremium: !video.isPremium }));
        } catch (err) {
            window.alert(err.response?.data?.message || "Failed to update.");
        } finally {
            setBusyId(null);
        }
    };

    const saveEdit = async () => {
        if (!editing.title.trim()) return window.alert("Title cannot be empty.");
        if (!parseYoutubeId(editing.youtubeUrl)) return window.alert("Enter a valid YouTube video link.");
        setBusyId(editing.id);
        try {
            replaceRow(await updateTopicVideo(editing.id, { title: editing.title.trim(), youtubeUrl: editing.youtubeUrl }));
            setEditing(null);
        } catch (err) {
            window.alert(err.response?.data?.message || "Failed to update.");
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async (video) => {
        if (!window.confirm(`Delete the video for "${video.topic?.name}"?`)) return;
        setBusyId(video.id);
        try {
            await deleteTopicVideo(video.id);
            setVideos((list) => list.filter((v) => v.id !== video.id));
        } catch (err) {
            window.alert(err.response?.data?.message || "Failed to delete.");
        } finally {
            setBusyId(null);
        }
    };

    return (
        <div className="p-6 md:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <h1 className="font-bold">🎬 Topic Videos</h1>
                <Link
                    to="/admin/topic-video-add"
                    className="px-4 py-2 bg-[#51216E] hover:bg-[#35095E] text-white rounded-lg font-medium transition-all"
                >
                    Add Video
                </Link>
            </div>

            <div className="bg-purple-50 p-5 rounded-xl mb-6 flex flex-col md:flex-row gap-4 items-end">
                <div className="w-full">
                    <label className="block font-semibold mb-1">Filter by Subject</label>
                    <select className={selectClass} value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                        <option value="">All Subjects</option>
                        {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                </div>
                <div className="w-full">
                    <label className="block font-semibold mb-1">Filter by Chapter</label>
                    <select className={selectClass} value={chapterId} onChange={(e) => setChapterId(e.target.value)} disabled={!subjectId}>
                        <option value="">All Chapters</option>
                        {chapters.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
                <button
                    type="button"
                    onClick={applyFilter}
                    className="px-6 py-3 bg-[#51216E] hover:bg-[#35095E] text-white rounded-lg font-medium"
                >
                    Apply
                </button>
            </div>

            {error && <div className="p-4 mb-4 rounded-lg bg-red-100 text-red-800 border border-red-200">{error}</div>}
            {!error && <p className="mb-3 text-gray-700">{loading ? "Loading…" : `${videos.length} video${videos.length !== 1 ? "s" : ""} found`}</p>}

            <div className={`space-y-3 ${loading ? "opacity-60" : ""}`}>
                {!loading && !error && videos.length === 0 && (
                    <p className="text-gray-500">No videos yet. Click "Add Video" to attach one to a topic.</p>
                )}
                {videos.map((video) => {
                    const isEditing = editing?.id === video.id;
                    const busy = busyId === video.id;
                    return (
                        <div key={video.id} className="bg-white rounded-lg shadow-sm border-2 border-gray-100 p-4 flex flex-col md:flex-row gap-4">
                            <a href={video.youtubeUrl} target="_blank" rel="noopener noreferrer" className="flex-shrink-0">
                                <img src={video.thumbnailUrl} alt="" className="w-full md:w-48 aspect-video object-cover rounded-lg bg-gray-100" />
                            </a>
                            <div className="flex-1 min-w-0 space-y-2">
                                <p className="text-xs text-gray-500">
                                    {video.topic?.chapter?.subject?.name} › {video.topic?.chapter?.name}
                                </p>
                                <p className="font-semibold text-[#35095E]">{video.topic?.name}</p>
                                {isEditing ? (
                                    <div className="space-y-2">
                                        <input
                                            className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg outline-none focus:border-[#51216E]"
                                            value={editing.title}
                                            onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                                            placeholder="Title"
                                        />
                                        <input
                                            className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg outline-none focus:border-[#51216E]"
                                            value={editing.youtubeUrl}
                                            onChange={(e) => setEditing({ ...editing, youtubeUrl: e.target.value })}
                                            placeholder="YouTube link"
                                        />
                                    </div>
                                ) : (
                                    <>
                                        <p className="text-gray-800 break-words">{video.title}</p>
                                        <a href={video.youtubeUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 break-all">
                                            {video.youtubeUrl}
                                        </a>
                                    </>
                                )}
                            </div>
                            <div className="flex md:flex-col flex-wrap gap-2 md:w-32 flex-shrink-0">
                                {isEditing ? (
                                    <>
                                        <button disabled={busy} onClick={saveEdit} className="px-4 py-1.5 rounded-lg bg-[#51216E] text-white disabled:opacity-50">Save</button>
                                        <button disabled={busy} onClick={() => setEditing(null)} className="px-4 py-1.5 rounded-lg border-2 border-gray-300 text-gray-700">Cancel</button>
                                    </>
                                ) : (
                                    <>
                                        <button
                                            disabled={busy}
                                            onClick={() => togglePremium(video)}
                                            title="Click to toggle"
                                            className={`px-4 py-1.5 rounded-lg font-medium disabled:opacity-50 ${video.isPremium ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"}`}
                                        >
                                            {video.isPremium ? "Premium" : "Free"}
                                        </button>
                                        <button
                                            disabled={busy}
                                            onClick={() => setEditing({ id: video.id, title: video.title, youtubeUrl: video.youtubeUrl })}
                                            className="px-4 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white disabled:opacity-50"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            disabled={busy}
                                            onClick={() => handleDelete(video)}
                                            className="px-4 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white disabled:opacity-50"
                                        >
                                            Delete
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default TopicVideos;
