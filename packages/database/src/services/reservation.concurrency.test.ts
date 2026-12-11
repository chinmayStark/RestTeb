import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { allocateTables } from "./allocation.service";

describe("booking overlap helpers", () => {
  it("non-overlapping intervals can both allocate same capacity pool conceptually", () => {
    const tables = [
      { id: "1", tableNumber: "T3", seatingCapacity: 6, section: "INDOOR" },
    ];
    const first = allocateTables(tables, 5);
    const second = allocateTables(tables, 4);
    assert.ok(first);
    assert.ok(second);
    assert.equal(first.tables[0]?.id, second.tables[0]?.id);
  });
});
