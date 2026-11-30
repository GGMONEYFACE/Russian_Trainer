import type { Level1Data } from "@/lib/types";

type EndingChartData = Pick<Level1Data, "endings" | "genderLabels" | "spellingNote" | "hushNeuter">;

const order = ["masculine", "feminine", "neuter", "plural"] as const;

export function EndingChart({ data }: { data: EndingChartData }) {
  return (
    <>
    <div className="ending-charts">
      {(["hard", "soft"] as const).map((stem) => (
        <div key={stem} className="ending-chart">
          <h3 className="ending-chart__title">
            {stem === "hard" ? "Hard stem" : "Soft stem"}
            <span>
              {stem === "hard" ? "новый, красный" : "синий"}
            </span>
          </h3>
          <div className="ending-chart__grid">
            {order.map((gender) => (
              <div key={gender} className="ending-chart__cell">
                <span className="ending-chart__label">
                  {data.genderLabels[gender].en}
                </span>
                <span className="ending-chart__value">
                  {data.endings[stem][gender]}
                  {stem === "hard" && gender === "neuter" && data.hushNeuter
                    ? ` · unstressed ${data.hushNeuter.unstressed}`
                    : ""}
                </span>
                <span className="ending-chart__ru">
                  {data.genderLabels[gender].ru}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
    {data.spellingNote ? <p className="ending-chart__note">{data.spellingNote}</p> : null}
    </>
  );
}
