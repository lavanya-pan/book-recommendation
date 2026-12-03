import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import RatingStars from "../components/RatingStars.jsx";
import SimilarBooks from "../components/SimilarBooks.jsx";
import BookReviews from "../components/BookReviews.jsx";
import { getBook } from "../api/books.js";
// How many tags the fallback sentence shows. The full list is already shown under the facts.
const SUMMARY_TAG_COUNT = 3;

/** Builds a short sentence from the genre, author, year and tags, for books without a description. */
function buildSummary(book, tags) {
    const genre = book.genre ? book.genre.trim() : "";
    const author = book.author ? book.author.trim() : "";
    const article = /^[aeiou]/i.test(genre) ? "An" : "A";

    let sentence = genre ? `${article} ${genre} book` : "A book";
    if (author) {
        sentence += ` by ${author}`;
    }
    if (book.publishedYear != null) {
        const year = book.publishedYear < 0 ? `${Math.abs(book.publishedYear)} BC` : book.publishedYear;
        sentence += `, first published in ${year}`;
    }
    sentence += ".";

    const shownTags = tags.slice(0, SUMMARY_TAG_COUNT);
    if (shownTags.length > 0) {
        sentence += ` Tags: ${shownTags.join(", ")}.`;
    }
    return sentence;
}

/** Detail page for one book: facts, rating stars, reviews and similar books. */
export default function BookDetailPage() {
    const { id } = useParams();
    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [coverFailed, setCoverFailed] = useState(false);

    // Load the book whenever the ID in the address changes.
    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError("");
        setBook(null);
        setCoverFailed(false);
        getBook(id)
            .then((data) => {
                if (!cancelled) setBook(data);
            })
            .catch((err) => {
                if (cancelled) return;
                setError(
                    err.response && err.response.status === 404
                        ? "Book not found."
                        : "Could not load the book. Is the backend running?"
                );
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [id]);

    if (loading) {
        return <main className="mx-auto max-w-5xl p-4 pt-6 opacity-70">Loading...</main>;
    }

    if (error || !book) {
        return (
            <main className="mx-auto max-w-5xl p-4 pt-6">
                <p className="mb-4 rounded border border-red-500 p-3 text-red-500">{error}</p>
                <Link to="/books" className="underline">
                    Back to Browse
                </Link>
            </main>
        );
    }

    const tags = book.tags ? book.tags.split(",").map((t) => t.trim()).filter(Boolean) : [];
    const hasRating = typeof book.avgRating === "number" && book.avgRating > 0;
    const showCover = book.coverUrl && !coverFailed;

    return (
        <main className="mx-auto max-w-5xl p-4 pt-6">
            <Link to="/books" className="text-sm underline">
                ← Back to Browse
            </Link>

            <div className="mt-4 flex flex-col gap-6 md:flex-row">
                <div className="w-full shrink-0 md:w-64">
                    {showCover ? (
                        <img
                            src={book.coverUrl}
                            alt={`Cover of ${book.title}`}
                            onError={() => setCoverFailed(true)}
                            className="w-full rounded object-cover"
                        />
                    ) : (
                        <div className="flex h-80 w-full items-center justify-center rounded bg-current/10 p-4 text-center">
                            {book.title}
                        </div>
                    )}
                </div>

                <div className="flex-1">
                    <h1 className="text-3xl font-bold">{book.title}</h1>
                    <p className="mt-1 text-lg opacity-80">by {book.author}</p>

                    <p className="mt-3 text-sm">
                        {hasRating ? (
                            <>
                                ★ {book.avgRating.toFixed(2)}{" "}
                                <span className="opacity-60">
                                    ({book.ratingCount.toLocaleString()} ratings)
                                </span>
                            </>
                        ) : (
                            <span className="opacity-60">No ratings yet</span>
                        )}
                    </p>

                    <div className="mt-2">
                        <RatingStars bookId={book.id} value={book.avgRating} />
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                        <Link
                            to={`/books?genre=${encodeURIComponent(book.genre)}`}
                            className="rounded-full border border-current/40 px-3 py-1 capitalize"
                        >
                            {book.genre}
                        </Link>
                        {book.publishedYear != null && <span>Published {book.publishedYear}</span>}
                        {book.pageCount != null && <span>{book.pageCount} pages</span>}
                    </div>

                    {tags.length > 0 && (
                        <p className="mt-3 text-sm opacity-70">Tags: {tags.join(", ")}</p>
                    )}

                    <h2 className="mt-6 text-xl font-semibold">About this book</h2>
                    <p className="mt-2">
                        {book.description && book.description.trim() ? book.description : buildSummary(book, tags)}
                    </p>
                </div>
            </div>

            <section className="mt-10">
                <BookReviews bookId={book.id} />
            </section>

            <section className="mt-10">
                <SimilarBooks bookId={id} />
            </section>
        </main>
    );
}