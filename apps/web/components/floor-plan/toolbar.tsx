"use client";

import { useFloorPlanStore } from "./store";
import type { FloorElementType } from "./types";

const ELEMENT_TOOLS: { id: FloorElementType; label: string }[] = [
  { id: "WALL", label: "Wall" },
  { id: "DOOR", label: "Door" },
  { id: "WINDOW", label: "Window" },
  { id: "COUNTER", label: "Counter" },
  { id: "BAR", label: "Bar" },
  { id: "RECEPTION", label: "Reception" },
  { id: "AREA", label: "Area" },
  { id: "OBSTACLE", label: "Obstacle" },
];

export function FloorPlanToolbar({
  onSave,
  onRefreshAvailability,
}: {
  onSave: () => void;
  onRefreshAvailability: () => void;
}) {
  const tool = useFloorPlanStore((s) => s.tool);
  const setTool = useFloorPlanStore((s) => s.setTool);
  const snap = useFloorPlanStore((s) => s.snap);
  const setSnap = useFloorPlanStore((s) => s.setSnap);
  const viewMode = useFloorPlanStore((s) => s.viewMode);
  const setViewMode = useFloorPlanStore((s) => s.setViewMode);
  const dirty = useFloorPlanStore((s) => s.dirty);
  const saving = useFloorPlanStore((s) => s.saving);
  const removeSelected = useFloorPlanStore((s) => s.removeSelected);
  const addTable = useFloorPlanStore((s) => s.addTable);
  const meta = useFloorPlanStore((s) => s.meta);

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border)] bg-white p-3">
      <button
        type="button"
        className={btn(tool === "select")}
        onClick={() => setTool("select")}
      >
        Select
      </button>
      <button
        type="button"
        className={btn(tool === "table")}
        onClick={() => {
          setTool("table");
          addTable();
        }}
      >
        + Table
      </button>
      {ELEMENT_TOOLS.map((t) => (
        <button
          key={t.id}
          type="button"
          className={btn(tool === t.id)}
          onClick={() => setTool(t.id)}
        >
          {t.label}
        </button>
      ))}

      <span className="mx-1 h-6 w-px bg-[var(--border)]" />

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={snap}
          onChange={(e) => setSnap(e.target.checked)}
        />
        Snap
      </label>

      <button
        type="button"
        className={btn(viewMode === "2d")}
        onClick={() => setViewMode("2d")}
      >
        2D
      </button>
      <button
        type="button"
        className={btn(viewMode === "3d")}
        onClick={() => setViewMode("3d")}
      >
        3D
      </button>

      <button
        type="button"
        className="rounded-xl border border-[var(--border)] px-3 py-1.5 text-sm"
        onClick={() => removeSelected()}
      >
        Delete
      </button>

      <button
        type="button"
        className="rounded-xl border border-[var(--border)] px-3 py-1.5 text-sm"
        onClick={() => onRefreshAvailability()}
      >
        Refresh status
      </button>

      <div className="ml-auto flex items-center gap-2">
        {meta ? (
          <span className="text-xs text-[var(--muted)]">v{meta.version}</span>
        ) : null}
        {dirty ? (
          <span className="text-xs font-medium text-amber-700">Unsaved</span>
        ) : null}
        <button
          type="button"
          disabled={saving || !dirty}
          onClick={() => onSave()}
          className="rt-btn-primary rounded-xl bg-[var(--rt-forest)] px-4 py-1.5 text-sm font-semibold disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save layout"}
        </button>
      </div>
    </div>
  );
}

function btn(active: boolean) {
  return `rounded-xl px-3 py-1.5 text-sm border ${
    active
      ? "border-[var(--rt-forest)] bg-[var(--rt-forest)]/10 font-semibold"
      : "border-[var(--border)] bg-white"
  }`;
}
