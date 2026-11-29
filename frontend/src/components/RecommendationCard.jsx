import { useState } from "react";
import { addToWishlist } from "../api/wishlist.js";
import { useAuth } from "../context/AuthContext.jsx";

// One recommended book with the reason it was recommended.
// Logged-in readers also get a button to save the book to their wishlist.
export default function RecommendationCard({ book }) {
  const { user, isLoggedIn } = useAuth();
  const [status, setStatus] = useState("idle"); // idle | saving | added | already | error

  async function handleAdd() {
    setStatus("saving");
    try {
      await addToWishlist(user.id, book.id);
      setStatus("added");
    } catch (err) {
      setStatus(err.response?.status === 409 ? "already" : "error");
    }
  }

  const messages = {
    added: "Added to your wishlist",
    already: "Already in your wishlist",
    error: "Could not add, try again",
  };

  return (
    <article className="flex flex-col rounded-xl border border-[var(--color-accent)] p-4 shadow-sm">
      <h3 className="text-lg font-semibold leading-snug">{book.title}</h3>
      <p className="mt-1 text-sm opacity-80">{book.author}</p>
      {book.genre && (
        <span className="mt-3 w-fit rounded-full bg-[var(--color-accent)] px-3 py-1 text-xs font-medium text-[var(--color-bg)]">
          {book.genre}
        </span>
      )}
      <p className="mt-3 text-sm italic opacity-80">{book.reason}</p>
      {isLoggedIn && (
        <div className="mt-4">
          {status === "added" || status === "already" ? (
            <p className="text-sm font-medium">{messages[status]}</p>
          ) : (
            <>
              <button
                type="button"
                onClick={handleAdd}
                disabled={status === "saving"}
                className="rounded-lg border border-[var(--color-accent)] px-3 py-1 text-sm font-medium hover:bg-[var(--color-accent)] hover:text-[var(--color-bg)] disabled:opacity-50"
              >
                {status === "saving" ? "Adding..." : "Add to wishlist"}
              </button>
              {status === "error" && (
                <p className="mt-2 text-sm">{messages.error}</p>
              )}
            </>
          )}
        </div>
      )}
    </article>
  );
}
