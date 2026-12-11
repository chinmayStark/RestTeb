"use client";

import { create } from "zustand";
import type {
  AvailabilityRow,
  EditorElement,
  EditorTable,
  FloorElementType,
  FloorMeta,
  TableShape,
} from "./types";

type Tool =
  | "select"
  | "pan"
  | "table"
  | FloorElementType;

type Selection =
  | { kind: "table"; clientId: string }
  | { kind: "element"; clientId: string }
  | null;

type FloorPlanState = {
  meta: FloorMeta | null;
  elements: EditorElement[];
  tables: EditorTable[];
  availability: Record<string, AvailabilityRow["computedState"]>;
  tool: Tool;
  selection: Selection;
  snap: boolean;
  viewMode: "2d" | "3d";
  dirty: boolean;
  saving: boolean;
  message: string | null;
  loadFloor: (payload: {
    meta: FloorMeta;
    elements: EditorElement[];
    tables: EditorTable[];
  }) => void;
  setTool: (tool: Tool) => void;
  setViewMode: (mode: "2d" | "3d") => void;
  setSnap: (snap: boolean) => void;
  setSelection: (selection: Selection) => void;
  setAvailability: (rows: AvailabilityRow[]) => void;
  setMessage: (message: string | null) => void;
  setSaving: (saving: boolean) => void;
  addTable: (partial?: Partial<EditorTable>) => void;
  addElement: (elementType: FloorElementType, partial?: Partial<EditorElement>) => void;
  updateTable: (clientId: string, patch: Partial<EditorTable>) => void;
  updateElement: (clientId: string, patch: Partial<EditorElement>) => void;
  removeSelected: () => void;
  markClean: (version: number) => void;
};

let seq = 0;
function nextId(prefix: string) {
  seq += 1;
  return `${prefix}-${Date.now()}-${seq}`;
}

function snapValue(v: number, grid: number, enabled: boolean) {
  if (!enabled || grid <= 0) return v;
  return Math.round(v / grid) * grid;
}

export const useFloorPlanStore = create<FloorPlanState>((set, get) => ({
  meta: null,
  elements: [],
  tables: [],
  availability: {},
  tool: "select",
  selection: null,
  snap: true,
  viewMode: "2d",
  dirty: false,
  saving: false,
  message: null,

  loadFloor: ({ meta, elements, tables }) =>
    set({
      meta,
      elements,
      tables,
      dirty: false,
      selection: null,
      message: null,
    }),

  setTool: (tool) => set({ tool }),
  setViewMode: (viewMode) => set({ viewMode }),
  setSnap: (snap) => set({ snap }),
  setSelection: (selection) => set({ selection }),
  setAvailability: (rows) =>
    set({
      availability: Object.fromEntries(rows.map((r) => [r.tableId, r.computedState])),
    }),
  setMessage: (message) => set({ message }),
  setSaving: (saving) => set({ saving }),

  addTable: (partial) => {
    const meta = get().meta;
    if (!meta) return;
    const grid = meta.gridSize;
    const snap = get().snap;
    const table: EditorTable = {
      clientId: nextId("table"),
      tableNumber: `T${get().tables.length + 1}`,
      seatingCapacity: 4,
      section: "INDOOR",
      tableType: "REGULAR",
      shape: "RECTANGLE" as TableShape,
      status: "ACTIVE",
      positionX: snapValue(meta.width / 2 - 0.6, grid, snap),
      positionY: snapValue(meta.height / 2 - 0.6, grid, snap),
      width: 1.2,
      height: 1.2,
      rotation: 0,
      ...partial,
    };
    set((s) => ({
      tables: [...s.tables, table],
      selection: { kind: "table", clientId: table.clientId },
      tool: "select",
      dirty: true,
    }));
  },

  addElement: (elementType, partial) => {
    const meta = get().meta;
    if (!meta) return;
    const grid = meta.gridSize;
    const snap = get().snap;
    const defaults: Record<FloorElementType, { width: number; height: number }> = {
      WALL: { width: 4, height: 0.25 },
      DOOR: { width: 1, height: 0.3 },
      WINDOW: { width: 1.5, height: 0.2 },
      ENTRANCE: { width: 2, height: 0.4 },
      EXIT: { width: 2, height: 0.4 },
      DECORATION: { width: 1, height: 1 },
      AREA: { width: 4, height: 3 },
      OBSTACLE: { width: 1, height: 1 },
      COUNTER: { width: 3, height: 0.8 },
      BAR: { width: 4, height: 1 },
      RECEPTION: { width: 2, height: 1 },
    };
    const size = defaults[elementType];
    const element: EditorElement = {
      clientId: nextId("el"),
      elementType,
      label: elementType,
      x: snapValue(meta.width / 2 - size.width / 2, grid, snap),
      y: snapValue(meta.height / 2 - size.height / 2, grid, snap),
      width: size.width,
      height: size.height,
      rotation: 0,
      ...partial,
    };
    set((s) => ({
      elements: [...s.elements, element],
      selection: { kind: "element", clientId: element.clientId },
      tool: "select",
      dirty: true,
    }));
  },

  updateTable: (clientId, patch) => {
    const meta = get().meta;
    const snap = get().snap;
    const grid = meta?.gridSize ?? 1;
    const nextPatch = { ...patch };
    if (typeof nextPatch.positionX === "number") {
      nextPatch.positionX = snapValue(nextPatch.positionX, grid, snap);
    }
    if (typeof nextPatch.positionY === "number") {
      nextPatch.positionY = snapValue(nextPatch.positionY, grid, snap);
    }
    set((s) => ({
      tables: s.tables.map((t) => (t.clientId === clientId ? { ...t, ...nextPatch } : t)),
      dirty: true,
    }));
  },

  updateElement: (clientId, patch) => {
    const meta = get().meta;
    const snap = get().snap;
    const grid = meta?.gridSize ?? 1;
    const nextPatch = { ...patch };
    if (typeof nextPatch.x === "number") {
      nextPatch.x = snapValue(nextPatch.x, grid, snap);
    }
    if (typeof nextPatch.y === "number") {
      nextPatch.y = snapValue(nextPatch.y, grid, snap);
    }
    set((s) => ({
      elements: s.elements.map((e) =>
        e.clientId === clientId ? { ...e, ...nextPatch } : e,
      ),
      dirty: true,
    }));
  },

  removeSelected: () => {
    const { selection } = get();
    if (!selection) return;
    if (selection.kind === "table") {
      set((s) => ({
        tables: s.tables.filter((t) => t.clientId !== selection.clientId),
        selection: null,
        dirty: true,
      }));
    } else {
      set((s) => ({
        elements: s.elements.filter((e) => e.clientId !== selection.clientId),
        selection: null,
        dirty: true,
      }));
    }
  },

  markClean: (version) =>
    set((s) => ({
      dirty: false,
      meta: s.meta ? { ...s.meta, version } : s.meta,
    })),
}));
