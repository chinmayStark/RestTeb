export type FloorElementType =
  | "WALL"
  | "DOOR"
  | "WINDOW"
  | "ENTRANCE"
  | "EXIT"
  | "DECORATION"
  | "AREA"
  | "OBSTACLE"
  | "COUNTER"
  | "BAR"
  | "RECEPTION";

export type TableShape = "SQUARE" | "RECTANGLE" | "ROUND" | "OVAL";
export type ComputedTableState = "AVAILABLE" | "RESERVED" | "OCCUPIED" | "MAINTENANCE";

export type EditorElement = {
  clientId: string;
  id?: string;
  elementType: FloorElementType;
  label: string | null;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
};

export type EditorTable = {
  clientId: string;
  id?: string;
  tableNumber: string;
  seatingCapacity: number;
  section: "INDOOR" | "OUTDOOR" | "ROOFTOP" | "BAR" | "PRIVATE";
  tableType: "REGULAR" | "VIP" | "BOOTH";
  shape: TableShape;
  status: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
  positionX: number;
  positionY: number;
  width: number;
  height: number;
  rotation: number;
};

export type FloorMeta = {
  id: string;
  restaurantId: string;
  name: string;
  width: number;
  height: number;
  gridSize: number;
  backgroundColor: string | null;
  version: number;
};

export type AvailabilityRow = {
  tableId: string;
  tableNumber: string;
  computedState: ComputedTableState;
};

export const STATE_COLORS: Record<ComputedTableState, string> = {
  AVAILABLE: "#22c55e",
  RESERVED: "#f59e0b",
  OCCUPIED: "#ef4444",
  MAINTENANCE: "#94a3b8",
};

export const ELEMENT_COLORS: Record<FloorElementType, string> = {
  WALL: "#334155",
  DOOR: "#92400e",
  WINDOW: "#38bdf8",
  ENTRANCE: "#16a34a",
  EXIT: "#dc2626",
  DECORATION: "#a855f7",
  AREA: "#86efac",
  OBSTACLE: "#64748b",
  COUNTER: "#78716c",
  BAR: "#b45309",
  RECEPTION: "#0f766e",
};
