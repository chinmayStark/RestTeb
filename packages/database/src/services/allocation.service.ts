export type AllocatableTable = {
  id: string;
  tableNumber: string;
  seatingCapacity: number;
  section: string;
};

export type TableCombination = {
  tables: AllocatableTable[];
  totalCapacity: number;
  waste: number;
};

export type AllocationStrategy = (
  tables: AllocatableTable[],
  guestCount: number,
  preferredSection?: string,
) => TableCombination | null;

/**
 * Prefer: fewest tables, then least unused capacity, then preferred section.
 * Example: 5 guests → prefer 6-top over 8-top; avoid 2+4 if a single 6 exists.
 */
export const defaultAllocationStrategy: AllocationStrategy = (
  tables,
  guestCount,
  preferredSection,
) => {
  if (guestCount <= 0 || tables.length === 0) {
    return null;
  }

  const scored = [...tables].sort((a, b) => {
    if (preferredSection) {
      const aPref = a.section === preferredSection ? 0 : 1;
      const bPref = b.section === preferredSection ? 0 : 1;
      if (aPref !== bPref) return aPref - bPref;
    }
    return a.seatingCapacity - b.seatingCapacity;
  });

  // Single table: smallest capacity that fits
  const single = scored.find((t) => t.seatingCapacity >= guestCount);
  if (single) {
    return {
      tables: [single],
      totalCapacity: single.seatingCapacity,
      waste: single.seatingCapacity - guestCount,
    };
  }

  // Combinations: prefer fewer tables, then less waste
  let best: TableCombination | null = null;
  const n = scored.length;
  const maxTables = Math.min(4, n);

  for (let size = 2; size <= maxTables; size += 1) {
    const combos = combinations(scored, size);
    for (const combo of combos) {
      const totalCapacity = combo.reduce((sum, t) => sum + t.seatingCapacity, 0);
      if (totalCapacity < guestCount) continue;
      const waste = totalCapacity - guestCount;
      const candidate: TableCombination = { tables: combo, totalCapacity, waste };
      if (
        !best ||
        candidate.tables.length < best.tables.length ||
        (candidate.tables.length === best.tables.length &&
          candidate.waste < best.waste)
      ) {
        best = candidate;
      }
    }
    if (best) break; // stop at smallest number of tables that works
  }

  return best;
};

function combinations<T>(items: T[], size: number): T[][] {
  if (size === 0) return [[]];
  if (items.length < size) return [];
  const [first, ...rest] = items;
  if (first === undefined) return [];
  const withFirst = combinations(rest, size - 1).map((c) => [first, ...c]);
  const withoutFirst = combinations(rest, size);
  return [...withFirst, ...withoutFirst];
}

export function allocateTables(
  tables: AllocatableTable[],
  guestCount: number,
  preferredSection?: string,
  strategy: AllocationStrategy = defaultAllocationStrategy,
) {
  return strategy(tables, guestCount, preferredSection);
}
