import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useLedger } from "@/hooks/useLedger";

describe("useLedger", () => {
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
