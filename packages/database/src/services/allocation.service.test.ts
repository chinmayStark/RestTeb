import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { allocateTables, type AllocatableTable } from "./allocation.service";

const tables: AllocatableTable[] = [
  { id: "1", tableNumber: "T1", seatingCapacity: 2, section: "INDOOR" },
  { id: "2", tableNumber: "T2", seatingCapacity: 4, section: "INDOOR" },
  { id: "3", tableNumber: "T3", seatingCapacity: 6, section: "INDOOR" },
  { id: "4", tableNumber: "T4", seatingCapacity: 8, section: "INDOOR" },
];

describe("allocateTables", () => {
  it("prefers smallest single table that fits (5 → 6 not 8)", () => {
    const result = allocateTables(tables, 5);
    assert.ok(result);
    assert.equal(result.tables.length, 1);
    assert.equal(result.tables[0]?.tableNumber, "T3");
    assert.equal(result.waste, 1);
  });

  it("combines tables when no single table fits", () => {
    const smallOnly: AllocatableTable[] = [
      { id: "1", tableNumber: "T1", seatingCapacity: 2, section: "INDOOR" },
      { id: "2", tableNumber: "T2", seatingCapacity: 4, section: "INDOOR" },
    ];
    const result = allocateTables(smallOnly, 5);
    assert.ok(result);
    assert.equal(result.tables.length, 2);
    assert.equal(result.totalCapacity, 6);
  });

  it("returns null when impossible", () => {
    const result = allocateTables(
      [{ id: "1", tableNumber: "T1", seatingCapacity: 2, section: "INDOOR" }],
      10,
    );
    assert.equal(result, null);
  });
});
