import Link from "next/link";

export const metadata = {
  title: "Page not found",
  description: "That Russian Trainer page does not exist.",
};

export default function NotFound() {
  return (
    <div className="shell">
      <header className="page-hero">
        <h1>Page not found</h1>
        <p>That address is not a drill, chart, or account page.</p>
        <p>
          <Link href="/">Back to the start</Link>
        </p>
      </header>
    </div>
  );
}
