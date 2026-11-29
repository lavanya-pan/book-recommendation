import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import BookCard from "../components/BookCard.jsx";
import { getBooks, getGenres } from "../api/books.js";

const PAGE_SIZE = 20;

const SORT_OPTIONS = [
    { value: "title,asc", label: "Title A to Z" },
    { value: "avgRating,desc", label: "Highest rated" },
    { value: "ratingCount,desc", label: "Most rated" },
    { value: "publishedYear,desc", label: "Newest first" },
];

/** Browse and search page: search box, filters, sort menu, results grid and paging. */
export default function BrowsePage() {
    // Links such as /browse?genre=fantasy start the page with that filter applied.
    const [searchParams] = useSearchParams();
    const urlGenre = searchParams.get("genre") || "";
    const urlQuery = searchParams.get("query") || "";

    const [searchText, setSearchText] = useState(urlQuery);
    const [query, setQuery] = useState(urlQuery);
    const [genre, setGenre] = useState(urlGenre);
    const [minRating, setMinRating] = useState(0);
    const [sort, setSort] = useState("title,asc");
    const [page, setPage] = useState(0);
    const [genres, setGenres] = useState([]);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Apply a new genre or search that arrives through the address bar.
    useEffect(() => {
        setGenre(urlGenre);
        setQuery(urlQuery);
        setSearchText(urlQuery);
        setPage(0);
    }, [urlGenre, urlQuery]);

    // Load the genre list once.
    useEffect(() => {
        getGenres().then(setGenres).catch(() => setGenres([]));
    }, []);

    // Reload the books whenever a filter, the sort or the page changes.
    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError("");
        getBooks({ query, genre, minRating, page, size: PAGE_SIZE, sort })
            .then((data) => {
                if (!cancelled) setResult(data);
            })
            .catch(() => {
                if (!cancelled) setError("Could not load books. Is the backend running?");
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [query, genre, minRating, sort, page]);

    /** Applies the typed search text and goes back to the first page. */
    function handleSearch(event) {
        event.preventDefault();
        setQuery(searchText.trim());
        setPage(0);
    }

    /** Clears the search text and every filter. */
    function handleReset() {
        setSearchText("");
        setQuery("");
        setGenre("");
        setMinRating(0);
        setSort("title,asc");
        setPage(0);
    }

    const books = result ? result.content : [];
    const totalPages = result ? result.totalPages : 0;
    const field = "rounded border border-current/30 bg-[var(--color-bg)] px-2 py-2 text-[var(--color-text)]";

    return (
        <main className="mx-auto max-w-6xl p-4 pt-16">
            <h1 className="mb-4 text-2xl font-bold">Browse books</h1>

            <form onSubmit={handleSearch} className="mb-4 flex flex-wrap items-end gap-3">
                <input
                    type="search"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Search by title, author or genre"
                    className={`min-w-[14rem] flex-1 px-3 ${field}`}
                />
                <button type="submit" className="rounded bg-[var(--color-accent)] px-4 py-2 font-semibold text-white">
                    Search
                </button>

                <label className="text-sm">
                    Genre
                    <select
                        value={genre}
                        onChange={(e) => {
                            setGenre(e.target.value);
                            setPage(0);
                        }}
                        className={`ml-2 capitalize ${field}`}
                    >
                        <option value="">All</option>
                        {genres.map((g) => (
                            <option key={g} value={g}>
                                {g}
                            </option>
                        ))}
                    </select>
                </label>

                <label className="text-sm">
                    Min rating
                    <select
                        value={minRating}
                        onChange={(e) => {
                            setMinRating(Number(e.target.value));
                            setPage(0);
                        }}
                        className={`ml-2 ${field}`}
                    >
                        <option value={0}>Any</option>
                        <option value={3}>3+</option>
                        <option value={3.5}>3.5+</option>
                        <option value={4}>4+</option>
                        <option value={4.5}>4.5+</option>
                    </select>
                </label>

                <label className="text-sm">
                    Sort
                    <select
                        value={sort}
                        onChange={(e) => {
                            setSort(e.target.value);
                            setPage(0);
                        }}
                        className={`ml-2 ${field}`}
                    >
                        {SORT_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                                {o.label}
                            </option>
                        ))}
                    </select>
                </label>

                <button type="button" onClick={handleReset} className="text-sm underline">
                    Reset
                </button>
            </form>

            {error && <p className="mb-4 rounded border border-red-500 p-3 text-red-500">{error}</p>}
            {loading && <p className="mb-4 opacity-70">Loading...</p>}
            {!loading && !error && books.length === 0 && (
                <p className="opacity-70">No books match your search.</p>
            )}

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {books.map((book) => (
                    <BookCard key={book.id} book={book} />
                ))}
            </div>

            {totalPages > 1 && (
                <div className="mt-6 flex items-center justify-center gap-4">
                    <button
                        onClick={() => setPage(page - 1)}
                        disabled={page === 0}
                        className="rounded border border-current/40 px-3 py-1 disabled:opacity-40"
                    >
                        Previous
                    </button>
                    <span className="text-sm">
                        Page {page + 1} of {totalPages} ({result.totalElements} books)
                    </span>
                    <button
                        onClick={() => setPage(page + 1)}
                        disabled={page + 1 >= totalPages}
                        className="rounded border border-current/40 px-3 py-1 disabled:opacity-40"
                    >
                        Next
                    </button>
                </div>
            )}
        </main>
    );
}