import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useLedger, STORAGE_KEY } from "@/hooks/useLedger";

const input = (
  overrides: Partial<Parameters<ReturnType<typeof useLedger>["addTransaction"]>[0]> = {},
) => ({
  type: "expense" as const,
  amount: 10,
  category: "food" as const,
  description: "Groceries",
  date: new Date(2026, 5, 10, 12),
  ...overrides,
});

describe("useLedger", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("starts empty on first run, with no fake balance", () => {
    const { result } = renderHook(() => useLedger());

    expect(result.current.transactions).toHaveLength(0);
    expect(result.current.balance).toBe(0);
    expect(result.current.totalIncome).toBe(0);
    expect(result.current.totalExpenses).toBe(0);
    expect(result.current.storageError).toBeNull();
  });

  it("loads example transactions only on request", () => {
    const { result } = renderHook(() => useLedger());

    act(() => result.current.loadExamples());

    expect(result.current.transactions).toHaveLength(5);
    expect(result.current.totalIncome).toBe(5800);
    expect(result.current.totalExpenses).toBe(280);
    expect(result.current.balance).toBe(5520);
  });

  it("adds a transaction and updates the totals", () => {
    const { result } = renderHook(() => useLedger());

    act(() => {
      result.current.addTransaction(input({ amount: 120 }));
    });

    expect(result.current.transactions).toHaveLength(1);
    expect(result.current.totalExpenses).toBe(120);
    expect(result.current.balance).toBe(-120);
    expect(result.current.transactions[0].description).toBe("Groceries");
  });

  it("rejects zero, negative and non-finite amounts", () => {
    const { result } = renderHook(() => useLedger());

    act(() => {
      result.current.addTransaction(input({ amount: 0 }));
      result.current.addTransaction(input({ amount: -5 }));
      result.current.addTransaction(input({ amount: Number.NaN }));
    });

    expect(result.current.transactions).toHaveLength(0);
  });

  it("rounds amounts to cents so totals do not drift", () => {
    const { result } = renderHook(() => useLedger());

    act(() => {
      result.current.addTransaction(input({ amount: 0.1, description: "A" }));
      result.current.addTransaction(input({ amount: 0.2, description: "B" }));
    });

    expect(result.current.totalExpenses).toBe(0.3);
    expect(result.current.balance).toBe(-0.3);
  });

  it("edits a transaction in place", () => {
    const { result } = renderHook(() => useLedger());
    act(() => result.current.addTransaction(input({ amount: 120 })));
    const id = result.current.transactions[0].id;

    act(() => {
      result.current.editTransaction(
        id,
        input({ type: "income", amount: 200, category: "freelance", description: "Invoice" }),
      );
    });

    expect(result.current.transactions).toHaveLength(1);
    expect(result.current.transactions[0].id).toBe(id);
    expect(result.current.totalIncome).toBe(200);
    expect(result.current.totalExpenses).toBe(0);
    expect(result.current.balance).toBe(200);
  });

  it("deletes a transaction by id and can restore it (undo)", () => {
    const { result } = renderHook(() => useLedger());
    act(() => result.current.addTransaction(input()));
    const deleted = result.current.transactions[0];

    act(() => result.current.deleteTransaction(deleted.id));
    expect(result.current.transactions).toHaveLength(0);

    act(() => result.current.restoreTransaction(deleted));
    expect(result.current.transactions).toHaveLength(1);
    expect(result.current.transactions[0].id).toBe(deleted.id);

    // Restoring twice does not duplicate.
    act(() => result.current.restoreTransaction(deleted));
    expect(result.current.transactions).toHaveLength(1);
  });

  it("keeps transactions sorted newest first", () => {
    const { result } = renderHook(() => useLedger());

    act(() => {
      result.current.addTransaction(input({ description: "Old", date: new Date(2025, 0, 1, 12) }));
      result.current.addTransaction(input({ description: "New", date: new Date(2026, 0, 1, 12) }));
    });

    expect(result.current.transactions.map((t) => t.description)).toEqual(["New", "Old"]);
  });
});

describe("useLedger persistence", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("loads stored transactions on later runs", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        {
          id: "stored-1",
          type: "expense",
          amount: 42.5,
          category: "food",
          description: "Falafel wrap",
          date: new Date(2026, 5, 10).toISOString(),
        },
      ]),
    );

    const { result } = renderHook(() => useLedger());

    expect(result.current.transactions).toHaveLength(1);
    const stored = result.current.transactions[0];
    expect(stored.description).toBe("Falafel wrap");
    expect(stored.amount).toBe(42.5);
    expect(stored.date).toBeInstanceOf(Date);
    expect(stored.date.getTime()).toBe(new Date(2026, 5, 10).getTime());
    expect(result.current.totalExpenses).toBe(42.5);
  });

  it("saves added transactions to localStorage", () => {
    const { result } = renderHook(() => useLedger());

    act(() => {
      result.current.addTransaction(input({ amount: 12, category: "transport", description: "U-Bahn ticket" }));
    });

    const raw = window.localStorage.getItem(STORAGE_KEY);
    expect(raw).not.toBeNull();
    const stored = JSON.parse(raw as string) as Array<{ description: string; date: string }>;
    expect(stored.some((t) => t.description === "U-Bahn ticket")).toBe(true);
    expect(typeof stored[0].date).toBe("string");
  });

  it("a fresh hook after a reload sees the added transaction", () => {
    const first = renderHook(() => useLedger());

    act(() => {
      first.result.current.addTransaction(
        input({ type: "income", amount: 250, category: "freelance", description: "Logo design" }),
      );
    });
    first.unmount();

    const second = renderHook(() => useLedger());
    const added = second.result.current.transactions.find(
      (t) => t.description === "Logo design",
    );
    expect(added).toBeDefined();
    expect(added?.amount).toBe(250);
    expect(added?.date).toBeInstanceOf(Date);
    expect(second.result.current.totalIncome).toBe(250);
  });

  it("persists edits and deletions, including an emptied ledger", () => {
    const first = renderHook(() => useLedger());
    act(() => first.result.current.addTransaction(input({ amount: 30 })));
    const id = first.result.current.transactions[0].id;
    act(() => first.result.current.editTransaction(id, input({ amount: 35 })));
    first.unmount();

    const second = renderHook(() => useLedger());
    expect(second.result.current.totalExpenses).toBe(35);

    act(() => second.result.current.deleteTransaction(id));
    second.unmount();

    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("[]");
    const third = renderHook(() => useLedger());
    expect(third.result.current.transactions).toHaveLength(0);
  });

  it("starts empty with a warning when stored data is corrupt, keeping it aside", () => {
    window.localStorage.setItem(STORAGE_KEY, "{not valid json");

    const { result } = renderHook(() => useLedger());

    expect(result.current.transactions).toHaveLength(0);
    expect(result.current.storageError).not.toBeNull();
    expect(
      window.localStorage.getItem("my-ledger:transactions:corrupt-backup"),
    ).toBe("{not valid json");
  });

  it("drops invalid entries from stored data", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: "ok-1", type: "income", amount: 10, category: "gift", description: "Valid", date: new Date(2026, 3, 1).toISOString() },
        { id: "bad-1", type: "income", amount: "lots", category: "gift", description: "Bad amount", date: new Date(2026, 3, 1).toISOString() },
        { id: "bad-2", type: "income", amount: -5, category: "gift", description: "Negative", date: new Date(2026, 3, 1).toISOString() },
        { id: "bad-3", type: "income", amount: 5, category: "gift", description: "Bad date", date: "not a date" },
        null,
      ]),
    );

    const { result } = renderHook(() => useLedger());

    expect(result.current.transactions).toHaveLength(1);
    expect(result.current.transactions[0].id).toBe("ok-1");
  });

  it("replaceTransactions swaps the whole ledger and persists it", () => {
    const { result } = renderHook(() => useLedger());
    act(() => result.current.addTransaction(input()));

    act(() =>
      result.current.replaceTransactions([
        {
          id: "imported-1",
          type: "income",
          amount: 99,
          category: "gift",
          description: "Imported",
          date: new Date(2026, 2, 1, 12),
        },
      ]),
    );

    expect(result.current.transactions).toHaveLength(1);
    expect(result.current.balance).toBe(99);
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) as string) as Array<{
      id: string;
    }>;
    expect(stored[0].id).toBe("imported-1");
  });
});
