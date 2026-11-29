import client from "./client.js";

// All book calls use the shared client (base URL http://localhost:8080/api).

/** Fetches one page of books. params: { query, genre, minRating, page, size, sort }. */
export async function getBooks(params = {}) {
    const clean = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== "" && v !== null && v !== undefined)
    );
    const { data } = await client.get("/books", { params: clean });
    return data;
}

/** Fetches one book by its ID. */
export async function getBook(id) {
    const { data } = await client.get(`/books/${id}`);
    return data;
}

/** Fetches every genre in the catalogue, for the filter menu and genre chips. */
export async function getGenres() {
    const { data } = await client.get("/books/genres");
    return data;
}

/** Fetches the reviews of one book (public). */
export async function getReviews(bookId) {
    const { data } = await client.get(`/books/${bookId}/reviews`);
    return data;
}

/** Posts a review for a book. Needs a login; the server uses the logged-in user. */
export async function postReview(bookId, text) {
    const { data } = await client.post("/reviews", { bookId, text });
    return data;
}