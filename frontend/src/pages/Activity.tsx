import { useMemo, useState } from "react";
import {
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Search,
  X,
} from "lucide-react";
import Card from "../components/Card";
import { useTransactions } from "../hooks/useTransactions";
import { formatMAD } from "../lib/format";

const PAGE_SIZE = 10;

// Reads whichever timestamp field your backend returns (createdAt, created_at, or date)
function getTimestamp(tx: unknown): number {
  const record = tx as Record<string, unknown>;
  const raw = record.createdAt ?? record.created_at ?? record.date;
  if (typeof raw === "string" || typeof raw === "number") {
    const ms = new Date(raw).getTime();
    return Number.isNaN(ms) ? 0 : ms;
  }
  return 0;
}

function formatDateTime(ms: number): string | null {
  if (!ms) return null;
  return new Intl.DateTimeFormat(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(ms));
}

function getPageNumbers(current: number, total: number): (number | "…")[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: (number | "…")[] = [1];
  if (current > 3) pages.push("…");
  for (
    let p = Math.max(2, current - 1);
    p <= Math.min(total - 1, current + 1);
    p++
  ) {
    pages.push(p);
  }
  if (current < total - 2) pages.push("…");
  pages.push(total);
  return pages;
}

export default function Activity() {
  const { transactions, loading, error } = useTransactions();
  const [query, setQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [page, setPage] = useState(1);

  const filteredTransactions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const matched = normalizedQuery
      ? transactions.filter((tx) => {
          const reference = String(tx.reference ?? "").toLowerCase();
          const status = String(tx.status ?? "").toLowerCase();
          const amount = String(tx.amount ?? "");
          const formatted = formatMAD(tx.amount).toLowerCase();
          return (
            reference.includes(normalizedQuery) ||
            status.includes(normalizedQuery) ||
            amount.includes(normalizedQuery) ||
            formatted.includes(normalizedQuery)
          );
        })
      : [...transactions];

    return matched.sort((a, b) => {
      const diff = getTimestamp(a) - getTimestamp(b);
      if (diff !== 0) return sortOrder === "desc" ? -diff : diff;
      // Fallback to id order if two items share a timestamp or lack one
      return sortOrder === "desc"
        ? String(b.id).localeCompare(String(a.id))
        : String(a.id).localeCompare(String(b.id));
    });
  }, [transactions, query, sortOrder]);

  const totalItems = filteredTransactions.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedTransactions = filteredTransactions.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  function handleQueryChange(value: string) {
    setQuery(value);
    setPage(1);
  }

  function handleToggleSort() {
    setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
    setPage(1);
  }

  let body;
  if (loading) {
    body = (
      <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
        <p className="text-sm text-muted">Loading activity…</p>
      </div>
    );
  } else if (error) {
    body = (
      <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
        <p className="text-sm text-muted">{error}</p>
      </div>
    );
  } else if (transactions.length === 0) {
    body = (
      <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
        <span className="mb-1 flex size-12 items-center justify-center rounded-full bg-field text-slate">
          <Inbox className="size-5" aria-hidden />
        </span>
        <p className="text-sm font-semibold text-ink">No activity yet</p>
        <p className="max-w-xs text-sm text-muted">
          When a client pays your linked account, every payment and split shows
          up here in time order.
        </p>
      </div>
    );
  } else if (filteredTransactions.length === 0) {
    body = (
      <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
        <span className="mb-1 flex size-12 items-center justify-center rounded-full bg-field text-slate">
          <Search className="size-5" aria-hidden />
        </span>
        <p className="text-sm font-semibold text-ink">No matching activity</p>
        <p className="max-w-xs text-sm text-muted">
          Nothing matched &ldquo;{query.trim()}&rdquo;. Try another reference,
          status, or amount.
        </p>
        <button
          type="button"
          onClick={() => handleQueryChange("")}
          className="mt-2 rounded-full bg-sand px-3.5 py-1.5 text-xs font-medium text-ink transition hover:opacity-80"
        >
          Clear search
        </button>
      </div>
    );
  } else {
    body = (
      <div className="flex flex-col gap-3">
        {paginatedTransactions.map((transaction) => {
          const timestampLabel = formatDateTime(getTimestamp(transaction));
          return (
            <Card
              key={transaction.id}
              className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate text-sm font-medium text-ink">
                    {transaction.reference}
                  </span>
                  <span className="rounded-full bg-sand px-2 py-0.5 text-xs text-muted">
                    {transaction.status}
                  </span>
                </div>
                {timestampLabel && (
                  <span className="text-xs text-muted">{timestampLabel}</span>
                )}
              </div>

              <span className="shrink-0 text-sm font-semibold text-ink tabular-nums sm:text-right">
                {formatMAD(transaction.amount)}
              </span>
            </Card>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Header + search toolbar card */}
      <Card className="flex flex-col gap-5 p-6 sm:p-8">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-ink">
              Activity
            </h1>
            <p className="text-sm text-muted">
              All client payments in chronological order.
            </p>
          </div>
          {!loading && !error && (
            <span className="w-fit rounded-full bg-sand px-3 py-1 text-xs font-medium text-muted tabular-nums">
              {totalItems} {totalItems === 1 ? "activity" : "activities"}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search by reference, status, or amount…"
              aria-label="Search activities"
              className="w-full rounded-xl bg-field py-2.5 pl-10 pr-9 text-sm text-ink ring-1 ring-line/60 placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-slate"
            />
            {query && (
              <button
                type="button"
                onClick={() => handleQueryChange("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:bg-sand hover:text-ink"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleSort}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-sand-light px-4 py-2.5 text-sm font-medium text-ink ring-1 ring-line/60 transition hover:bg-sand"
          >
            <ArrowDownUp className="size-4 text-slate" aria-hidden />
            <span>{sortOrder === "desc" ? "Newest first" : "Oldest first"}</span>
          </button>
        </div>
      </Card>

      {/* Chronological activity list + pagination card */}
      <Card className="flex flex-col gap-6 p-6 sm:p-8">
        {body}

        {!loading && !error && totalItems > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-line/60 pt-4 sm:flex-row">
            <p className="text-xs text-muted tabular-nums">
              Showing {startIndex + 1}–
              {Math.min(startIndex + PAGE_SIZE, totalItems)} of {totalItems}
            </p>

            {totalPages > 1 && (
              <nav
                aria-label="Activity pagination"
                className="flex items-center gap-1"
              >
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="inline-flex items-center gap-1 rounded-xl bg-sand-light px-3 py-1.5 text-xs font-medium text-ink ring-1 ring-line/60 transition hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="size-3.5" aria-hidden />
                  <span>Prev</span>
                </button>

                {getPageNumbers(currentPage, totalPages).map((item, idx) =>
                  item === "…" ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className="px-2 text-xs text-muted"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPage(item)}
                      aria-current={item === currentPage ? "page" : undefined}
                      className={`flex size-8 items-center justify-center rounded-xl text-xs font-medium tabular-nums transition ${
                        item === currentPage
                          ? "bg-ink text-white"
                          : "bg-sand-light text-ink ring-1 ring-line/60 hover:bg-sand"
                      }`}
                    >
                      {item}
                    </button>
                  ),
                )}

                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="inline-flex items-center gap-1 rounded-xl bg-sand-light px-3 py-1.5 text-xs font-medium text-ink ring-1 ring-line/60 transition hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="size-3.5" aria-hidden />
                </button>
              </nav>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}