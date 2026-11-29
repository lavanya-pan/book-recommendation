import { useState } from "react";
import { Link } from "react-router-dom";

/** Formats a rating count as short text, for example 4780653 becomes "4.8M". */
function formatCount(n) {
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
    if (n >= 1000) return `${Math.round(n / 1000)}K`;
    return String(n);
}

/** Shows a book's cover, title, author and rating. Clicking it opens the book's detail page. */
export default function BookCard({ book }) {
    const [coverFailed, setCoverFailed] = useState(false);
    const showCover = book.coverUrl && !coverFailed;
    const hasRating = typeof book.avgRating === "number" && book.avgRating > 0;

    return (
        <Link
            to={`/books/${book.id}`}
            className="block rounded-lg border border-current/20 p-3 transition hover:border-current/50"
        >
            {showCover ? (
                <img
                    src={book.coverUrl}
                    alt={`Cover of ${book.title}`}
                    loading="lazy"
                    onError={() => setCoverFailed(true)}
                    className="h-56 w-full rounded object-cover"
                />
            ) : (
                <div className="flex h-56 w-full items-center justify-center rounded bg-current/10 p-2 text-center text-sm">
                    {book.title}
                </div>
            )}
            <h3 className="mt-2 line-clamp-2 text-sm font-semibold">{book.title}</h3>
            <p className="truncate text-xs opacity-70">{book.author}</p>
            <p className="mt-1 text-xs">
                {hasRating ? (
                    <>
                        ★ {book.avgRating.toFixed(1)}{" "}
                        <span className="opacity-60">({formatCount(book.ratingCount)})</span>
                    </>
                ) : (
                    <span className="opacity-60">No ratings yet</span>
                )}
            </p>
        </Link>
    );
}