import { describe, it, expect } from "vitest";
import type { Transaction } from "@/types/ledger";
import { exportBackupJson, exportCsv, monthTotals, parseBackupJson } from "@/lib/ledger-io";
import { parseAmount, roundToCents } from "@/lib/format";

const sample: Transaction[] = [
  {
    id: "a",
    type: "income",
    amount: 1000,
    category: "salary",
    description: "Salary, December",
    date: new Date(2026, 11, 1, 12),
  },
  {
    id: "b",
    type: "expense",
    amount: 42.5,
    category: "food",
    description: 'Groceries "big shop"',
    date: new Date(2026, 11, 3, 12),
  },
  {
    id: "c",
    type: "expense",
    amount: 10,
    category: "transport",
    description: "Ticket",
    date: new Date(2026, 10, 15, 12),
  },
];

describe("backup export/import", () => {
  it("round-trips through JSON", () => {
    const { transactions, skipped } = parseBackupJson(exportBackupJson(sample));
    expect(skipped).toBe(0);
    expect(transactions).toHaveLength(3);
    expect(transactions[0].description).toBe("Salary, December");
    expect(transactions[0].date.getTime()).toBe(sample[0].date.getTime());
    expect(transactions[1].amount).toBe(42.5);
  });

  it("accepts a bare transaction array (localStorage shape)", () => {
    const raw = JSON.stringify([
      { id: "x", type: "income", amount: 5, category: "gift", description: "Gift", date: "2026-01-01T12:00:00.000Z" },
    ]);
    const { transactions } = parseBackupJson(raw);
    expect(transactions).toHaveLength(1);
  });

  it("skips invalid and duplicate entries, counting them", () => {
    const raw = JSON.stringify({
      format: "my-ledger-backup",
      version: 1,
      transactions: [
        { id: "x", type: "income", amount: 5, category: "gift", description: "Gift", date: "2026-01-01T12:00:00.000Z" },
        { id: "x", type: "income", amount: 5, category: "gift", description: "Dupe", date: "2026-01-01T12:00:00.000Z" },
        { id: "y", type: "income", amount: -1, category: "gift", description: "Bad", date: "2026-01-01T12:00:00.000Z" },
      ],
    });
    const { transactions, skipped } = parseBackupJson(raw);
    expect(transactions).toHaveLength(1);
    expect(skipped).toBe(2);
  });

  it("rejects files that are not backups", () => {
    expect(() => parseBackupJson("not json")).toThrow(/not valid JSON/);
    expect(() => parseBackupJson('{"hello": 1}')).toThrow(/not a My Ledger backup/);
  });
});

describe("CSV export", () => {
  it("writes a header, signed amounts and escaped descriptions", () => {
    const csv = exportCsv(sample);
    const lines = csv.trim().split("\n");
    expect(lines[0]).toBe("date,type,category,description,amount_eur");
    expect(lines).toHaveLength(4);
    // Oldest first.
    expect(lines[1]).toContain("2026-11-15,expense,transport,Ticket,-10.00");
    expect(lines[2]).toContain('"Salary, December",1000.00');
    expect(lines[3]).toContain('"Groceries ""big shop""",-42.50');
  });
});

describe("monthTotals", () => {
  it("sums only the requested calendar month", () => {
    const december = monthTotals(sample, new Date(2026, 11, 15));
    expect(december).toEqual({ income: 1000, expenses: 42.5, net: 957.5 });

    const november = monthTotals(sample, new Date(2026, 10, 1));
    expect(november).toEqual({ income: 0, expenses: 10, net: -10 });

    const empty = monthTotals(sample, new Date(2025, 0, 1));
    expect(empty).toEqual({ income: 0, expenses: 0, net: 0 });
  });
});

describe("parseAmount", () => {
  it("accepts dot and comma decimals", () => {
    expect(parseAmount("12.50")).toBe(12.5);
    expect(parseAmount("12,50")).toBe(12.5);
    expect(parseAmount("1.234,56")).toBe(1234.56);
    expect(parseAmount("1,234.56")).toBe(1234.56);
    expect(parseAmount(" 7 ")).toBe(7);
  });

  it("rejects junk, zero and negatives", () => {
    expect(parseAmount("")).toBeNull();
    expect(parseAmount("abc")).toBeNull();
    expect(parseAmount("0")).toBeNull();
    expect(parseAmount("-5")).toBeNull();
    expect(parseAmount("1.234")).toBeNull();
    expect(parseAmount("12.345")).toBeNull();
  });
});

describe("roundToCents", () => {
  it("kills float drift", () => {
    expect(roundToCents(0.1 + 0.2)).toBe(0.3);
    expect(roundToCents(2.675)).toBe(2.68);
  });
});
