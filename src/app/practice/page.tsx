import { PracticeHub } from "@/components/PracticeHub";

export const metadata = {
  title: "Practice",
  description: "Choose a Russian grammar drill: gender agreement, case endings, or genitive quantities.",
};

export default function PracticePage() {
  return (
    <div className="shell">
      <header className="page-hero">
        <h1>Practice</h1>
        <p>Pick a drill. Each card keeps a score on this browser, including guest sessions.</p>
      </header>
      <PracticeHub />
    </div>
  );
}
