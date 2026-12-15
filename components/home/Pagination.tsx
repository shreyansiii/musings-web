"use client";

type Props = { page: number; pageCount: number; onPage: (n: number) => void };

export default function Pagination({ page, pageCount, onPage }: Props) {
  if (pageCount <= 1) return null;

  const nums: (number | "…")[] = [];
  for (let i = 1; i <= pageCount; i++) {
    if (i === 1 || i === pageCount || Math.abs(i - page) <= 1) nums.push(i);
    else if (nums[nums.length - 1] !== "…") nums.push("…");
  }

  return (
    <nav className="mz-pg" aria-label="Pagination">
      <button className="mz-pg-btn" disabled={page === 1} onClick={() => onPage(page - 1)}>
        &larr; Prev
      </button>
      {nums.map((n, i) =>
        n === "…" ? (
          <span key={"e" + i} className="mz-pg-dots">&hellip;</span>
        ) : (
          <button
            key={n}
            className="mz-pg-num"
            data-on={n === page}
            aria-current={n === page ? "page" : undefined}
            onClick={() => onPage(n)}
          >
            {n}
          </button>
        )
      )}
      <button className="mz-pg-btn" disabled={page === pageCount} onClick={() => onPage(page + 1)}>
        Next &rarr;
      </button>
    </nav>
  );
}
