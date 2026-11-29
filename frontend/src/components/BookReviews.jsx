import { useEffect, useState } from "react";
import { getReviews, postReview } from "../api/books.js";

/** Shows a book's reviews and a form to write one. A logged-in reader can post once per book. */
export default function BookReviews({ bookId }) {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [text, setText] = useState("");
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);

    /** Loads the reviews of this book from the backend. */
    async function load() {
        try {
            const data = await getReviews(bookId);
            setReviews(Array.isArray(data) ? data : data.content || []);
        } catch {
            setReviews([]);
        } finally {
            setLoading(false);
        }
    }

    // Reload whenever the book changes.
    useEffect(() => {
        setLoading(true);
        setMessage("");
        load();
    }, [bookId]);

    /** Sends the review and shows a clear message for a missing login or a second review. */
    async function handleSubmit(event) {
        event.preventDefault();
        if (!text.trim()) {
            setMessage("Please write something first.");
            return;
        }
        setSaving(true);
        setMessage("");
        try {
            await postReview(bookId, text.trim());
            setText("");
            setMessage("Thanks! Your review was posted.");
            await load();
        } catch (err) {
            const status = err.response && err.response.status;
            if (status === 401 || status === 403) {
                setMessage("Log in to write a review.");
            } else if (status === 409) {
                setMessage(
                    (err.response.data && err.response.data.message) ||
                    "You have already reviewed this book."
                );
            } else {
                setMessage("Could not post your review. Try again.");
            }
        } finally {
            setSaving(false);
        }
    }

    return (
        <div>
            <h2 className="text-xl font-semibold">Reviews</h2>

            <form onSubmit={handleSubmit} className="mt-3">
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={3}
                    placeholder="Write your review"
                    className="w-full rounded border border-current/30 bg-[var(--color-bg)] p-2 text-[var(--color-text)]"
                />
                <button
                    type="submit"
                    disabled={saving}
                    className="mt-2 rounded bg-[var(--color-accent)] px-4 py-2 font-semibold text-white disabled:opacity-50"
                >
                    {saving ? "Posting..." : "Post review"}
                </button>
                {message && <p className="mt-2 text-sm">{message}</p>}
            </form>

            {loading && <p className="mt-4 opacity-70">Loading reviews...</p>}
            {!loading && reviews.length === 0 && (
                <p className="mt-4 opacity-70">No reviews yet. Be the first.</p>
            )}

            <ul className="mt-4 space-y-3">
                {reviews.map((r, i) => (
                    <li key={r.id ?? i} className="rounded border border-current/20 p-3">
                        <p className="text-sm font-semibold">
                            {r.userName || r.username || r.name || "Reader"}
                            {r.createdAt && (
                                <span className="ml-2 font-normal opacity-60">
                                    {new Date(r.createdAt).toLocaleDateString()}
                                </span>
                            )}
                        </p>
                        <p className="mt-1">{r.text}</p>
                    </li>
                ))}
            </ul>
        </div>
    );
}