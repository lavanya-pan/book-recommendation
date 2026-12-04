import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import Logo from "../components/Logo.jsx";

// What the site can do, shown as cards under the hero.
const FEATURES = [
  {
    icon: "✨",
    title: "Picked for you",
    text: "Your For You page blends what a book is about with what similar readers loved, and every suggestion comes with a reason.",
  },
  {
    icon: "🧭",
    title: "Personality quiz",
    text: "Answer eight short questions to find your reader type and the genres that suit you best.",
  },
  {
    icon: "🌙",
    title: "Mood quiz",
    text: "Not sure what to read tonight? Tell us your mood and get a shelf of books to match it.",
  },
  {
    icon: "⭐",
    title: "Rate and review",
    text: "Give books one to five stars and write reviews. Your ratings make the next suggestions sharper.",
  },
  {
    icon: "🔖",
    title: "Wishlist and history",
    text: "Save books for later and keep track of what you are reading, have finished or dropped.",
  },
  {
    icon: "🎨",
    title: "A look that fits you",
    text: "Fantasy, Mystery or Romance: the whole site changes its colours to match your reading mood.",
  },
];

const STATS = [
  { value: "10,000", label: "books to explore" },
  { value: "7", label: "ways we recommend" },
  { value: "3", label: "reading themes" },
];

const STEPS = [
  { title: "Tell us about you", text: "Take a quiz or rate a few books you know." },
  { title: "We find your match", text: "We compare book content and what readers like you enjoyed." },
  { title: "Read and refine", text: "Rate what you read, and the suggestions keep getting better." },
];

// Home page: logo, a short introduction, the main features and how it works.
export default function Home() {
  const { isLoggedIn } = useAuth();
  const [status, setStatus] = useState("checking...");

  // Small connection check, so we can still see that the frontend reaches the backend.
  useEffect(() => {
    api.get("/health")
      .then((res) => setStatus(res.data.status))
      .catch(() => setStatus("not reachable"));
  }, []);

  const primaryButton =
    "rounded-[var(--radius-card)] bg-[var(--color-accent)] px-6 py-3 font-semibold text-[var(--color-accent-text)] transition hover:opacity-90";
  const secondaryButton =
    "rounded-[var(--radius-card)] border border-[var(--color-accent)] px-6 py-3 font-semibold transition hover:bg-[var(--color-surface)]";

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16">
      {/* Hero */}
      <section
        className="relative overflow-hidden rounded-[var(--radius-card)] px-6 py-14 text-center sm:py-20"
        style={{
          background:
            "radial-gradient(ellipse at top, color-mix(in srgb, var(--color-accent) 28%, transparent), transparent 65%)",
        }}
      >
        <div className="flex justify-center">
          <Logo size={96} />
        </div>
        <p
          className="mt-4 text-lg font-extrabold tracking-[0.35em] sm:text-xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          <span style={{ color: "var(--color-accent)" }}>NOVEL</span>
          <span>LAIRE</span>
        </p>
        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
          Find the book you will love next
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-[var(--color-muted)]">
          Novellaire is a book recommendation site. Tell us what you read and how you feel,
          and we suggest books you are likely to enjoy, with a reason for each one.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link to="/books" className={primaryButton}>Browse books</Link>
          {isLoggedIn ? (
            <Link to="/for-you" className={secondaryButton}>See my picks</Link>
          ) : (
            <Link to="/quiz" className={secondaryButton}>Take the quiz</Link>
          )}
        </div>
      </section>

      {/* Numbers */}
      <section className="mt-10 grid grid-cols-3 gap-4 text-center">
        {STATS.map((stat) => (
          <div key={stat.label}>
            <p
              className="text-3xl font-bold sm:text-4xl"
              style={{ color: "var(--color-accent)", fontFamily: "var(--font-heading)" }}
            >
              {stat.value}
            </p>
            <p className="mt-1 text-sm text-[var(--color-muted)]">{stat.label}</p>
          </div>
        ))}
      </section>

      {/* Features */}
      <section className="mt-14">
        <h2 className="text-center text-3xl font-bold">Everything a reader needs</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <article
              key={feature.title}
              className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
            >
              <span className="text-3xl" aria-hidden="true">{feature.icon}</span>
              <h3 className="mt-3 text-xl font-semibold">{feature.title}</h3>
              <p className="mt-2 text-[var(--color-muted)]">{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mt-14">
        <h2 className="text-center text-3xl font-bold">How it works</h2>
        <ol className="mt-8 grid gap-5 sm:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="text-center">
              <span
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-full text-xl font-bold"
                style={{
                  background: "var(--color-accent)",
                  color: "var(--color-accent-text)",
                  fontFamily: "var(--font-heading)",
                }}
              >
                {index + 1}
              </span>
              <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
              <p className="mt-1 text-[var(--color-muted)]">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <p className="mt-14 text-center text-xs text-[var(--color-muted)]">Backend status: {status}</p>
    </main>
  );
}
