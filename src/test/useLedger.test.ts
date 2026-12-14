import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useLedger, STORAGE_KEY } from "@/hooks/useLedger";

describe("useLedger", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("computes balance, income and expenses from the seed transactions", () => {
    const { result } = renderHook(() => useLedger());

    expect(result.current.totalIncome).toBe(5800);
    expect(result.current.totalExpenses).toBe(280);
    expect(result.current.balance).toBe(5520);
    expect(result.current.transactions).toHaveLength(5);
  });

  it("adds a transaction and updates the totals", () => {
    const { result } = renderHook(() => useLedger());

    act(() => {
      result.current.addTransaction("expense", 120, "food", "Groceries");
    });

    expect(result.current.transactions).toHaveLength(6);
    expect(result.current.totalExpenses).toBe(400);
    expect(result.current.balance).toBe(5400);
    expect(result.current.transactions[0].description).toBe("Groceries");
  });

  it("deletes a transaction by id", () => {
    const { result } = renderHook(() => useLedger());
    const firstId = result.current.transactions[0].id;

    act(() => {
      result.current.deleteTransaction(firstId);
    });

    expect(result.current.transactions).toHaveLength(4);
    expect(result.current.transactions.find((t) => t.id === firstId)).toBeUndefined();
  });

  it("keeps transactions sorted newest first", () => {
    const { result } = renderHook(() => useLedger());

    act(() => {
      result.current.addTransaction("income", 50, "gift", "Birthday gift", new Date(2025, 0, 1));
    });

    const times = result.current.transactions.map((t) => t.date.getTime());
    const sorted = [...times].sort((a, b) => b - a);
    expect(times).toEqual(sorted);
  });
});

describe("useLedger persistence", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("loads stored transactions instead of the seed on later runs", () => {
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
      ])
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
      result.current.addTransaction("expense", 12, "transport", "U-Bahn ticket");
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
      first.result.current.addTransaction("income", 250, "freelance", "Logo design");
    });
    first.unmount();

    const second = renderHook(() => useLedger());
    const added = second.result.current.transactions.find(
      (t) => t.description === "Logo design"
    );
    expect(added).toBeDefined();
    expect(added?.amount).toBe(250);
    expect(added?.date).toBeInstanceOf(Date);
    expect(second.result.current.totalIncome).toBe(6050);
  });

  it("persists deletions, including an emptied ledger", () => {
    const first = renderHook(() => useLedger());

    act(() => {
      for (const t of first.result.current.transactions) {
        first.result.current.deleteTransaction(t.id);
      }
    });
    first.unmount();

    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("[]");

    const second = renderHook(() => useLedger());
    expect(second.result.current.transactions).toHaveLength(0);
    expect(second.result.current.balance).toBe(0);
  });

  it("falls back to the seed when stored data is corrupt", () => {
    window.localStorage.setItem(STORAGE_KEY, "{not valid json");

    const { result } = renderHook(() => useLedger());

    expect(result.current.transactions).toHaveLength(5);
    expect(result.current.balance).toBe(5520);
  });

  it("drops invalid entries from stored data", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: "ok-1", type: "income", amount: 10, category: "gift", description: "Valid", date: new Date(2026, 3, 1).toISOString() },
        { id: "bad-1", type: "income", amount: "lots", category: "gift", description: "Bad amount", date: new Date(2026, 3, 1).toISOString() },
        { id: "bad-2", type: "income", amount: 5, category: "gift", description: "Bad date", date: "not a date" },
        null,
      ])
    );

    const { result } = renderHook(() => useLedger());

    expect(result.current.transactions).toHaveLength(1);
    expect(result.current.transactions[0].id).toBe("ok-1");
  });
});
