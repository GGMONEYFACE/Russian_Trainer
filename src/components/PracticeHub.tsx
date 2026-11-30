"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadDrillStats, type DrillStats } from "@/lib/progress";

const cards = [
  {
    id: "gender",
    href: "/practice/gender",
    title: "Gender agreement",
    text: "Adjective endings for masculine, feminine, neuter, and plural, plus a find-the-mistake round.",
  },
  {
    id: "cases",
    href: "/practice/case-endings",
    title: "Case endings",
    text: "Six cases, with real declension classes and a plural row.",
  },
  {
    id: "genitive",
    href: "/practice/genitive",
    title: "Genitive quantities",
    text: "1, 2–4, 5+, много, and нет with a full adjective–noun phrase.",
  },
];

export function PracticeHub() {
  const [stats, setStats] = useState<DrillStats>({});

  useEffect(() => {
    setStats(loadDrillStats());
  }, []);

  return (
    <div className="path-list">
      {cards.map((card) => {
        const record = stats[card.id];
        return (
          <Link key={card.id} href={card.href} className="path-item path-item--active practice-card">
            <span className="path-item__tag">
              {record ? `${record.correct}/${record.answered} on this browser` : "Not started"}
            </span>
            <h2>{card.title}</h2>
            <p>{card.text}</p>
          </Link>
        );
      })}
    </div>
  );
}
