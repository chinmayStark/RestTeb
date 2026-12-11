"use client";

import type { ReactNode } from "react";
import { useFloorPlanStore } from "./store";

export function PropertiesPanel() {
  const selection = useFloorPlanStore((s) => s.selection);
  const tables = useFloorPlanStore((s) => s.tables);
  const elements = useFloorPlanStore((s) => s.elements);
  const updateTable = useFloorPlanStore((s) => s.updateTable);
  const updateElement = useFloorPlanStore((s) => s.updateElement);
  const availability = useFloorPlanStore((s) => s.availability);

  if (!selection) {
    return (
      <aside className="rounded-2xl border border-[var(--border)] bg-white p-4 text-sm text-[var(--muted)]">
        Select a table or element to edit properties.
      </aside>
    );
  }

  if (selection.kind === "table") {
    const table = tables.find((t) => t.clientId === selection.clientId);
    if (!table) return null;
    const state = table.id ? availability[table.id] : undefined;

    return (
      <aside className="space-y-3 rounded-2xl border border-[var(--border)] bg-white p-4 text-sm">
        <h3 className="font-semibold">Table</h3>
        {state ? (
          <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
            Live: {state}
          </p>
        ) : null}
        <Field label="Number">
          <input
            value={table.tableNumber}
            onChange={(e) => updateTable(table.clientId, { tableNumber: e.target.value })}
            className="w-full rounded-lg border px-2 py-1.5"
          />
        </Field>
        <Field label="Seats">
          <input
            type="number"
            min={1}
            value={table.seatingCapacity}
            onChange={(e) =>
              updateTable(table.clientId, { seatingCapacity: Number(e.target.value) || 1 })
            }
            className="w-full rounded-lg border px-2 py-1.5"
          />
        </Field>
        <Field label="Shape">
          <select
            value={table.shape}
            onChange={(e) =>
              updateTable(table.clientId, {
                shape: e.target.value as typeof table.shape,
              })
            }
            className="w-full rounded-lg border px-2 py-1.5"
          >
            <option value="RECTANGLE">Rectangle</option>
            <option value="SQUARE">Square</option>
            <option value="ROUND">Round</option>
            <option value="OVAL">Oval</option>
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="X">
            <input
              type="number"
              step={0.1}
              value={round(table.positionX)}
              onChange={(e) =>
                updateTable(table.clientId, { positionX: Number(e.target.value) })
              }
              className="w-full rounded-lg border px-2 py-1.5"
            />
          </Field>
          <Field label="Y">
            <input
              type="number"
              step={0.1}
              value={round(table.positionY)}
              onChange={(e) =>
                updateTable(table.clientId, { positionY: Number(e.target.value) })
              }
              className="w-full rounded-lg border px-2 py-1.5"
            />
          </Field>
          <Field label="W">
            <input
              type="number"
              step={0.1}
              min={0.3}
              value={round(table.width)}
              onChange={(e) =>
                updateTable(table.clientId, { width: Number(e.target.value) || 0.3 })
              }
              className="w-full rounded-lg border px-2 py-1.5"
            />
          </Field>
          <Field label="H">
            <input
              type="number"
              step={0.1}
              min={0.3}
              value={round(table.height)}
              onChange={(e) =>
                updateTable(table.clientId, { height: Number(e.target.value) || 0.3 })
              }
              className="w-full rounded-lg border px-2 py-1.5"
            />
          </Field>
        </div>
        <Field label="Rotation °">
          <input
            type="number"
            value={round(table.rotation)}
            onChange={(e) =>
              updateTable(table.clientId, { rotation: Number(e.target.value) || 0 })
            }
            className="w-full rounded-lg border px-2 py-1.5"
          />
        </Field>
      </aside>
    );
  }

  const element = elements.find((e) => e.clientId === selection.clientId);
  if (!element) return null;

  return (
    <aside className="space-y-3 rounded-2xl border border-[var(--border)] bg-white p-4 text-sm">
      <h3 className="font-semibold">{element.elementType}</h3>
      <Field label="Label">
        <input
          value={element.label ?? ""}
          onChange={(e) => updateElement(element.clientId, { label: e.target.value })}
          className="w-full rounded-lg border px-2 py-1.5"
        />
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="X">
          <input
            type="number"
            step={0.1}
            value={round(element.x)}
            onChange={(e) => updateElement(element.clientId, { x: Number(e.target.value) })}
            className="w-full rounded-lg border px-2 py-1.5"
          />
        </Field>
        <Field label="Y">
          <input
            type="number"
            step={0.1}
            value={round(element.y)}
            onChange={(e) => updateElement(element.clientId, { y: Number(e.target.value) })}
            className="w-full rounded-lg border px-2 py-1.5"
          />
        </Field>
        <Field label="W">
          <input
            type="number"
            step={0.1}
            min={0.1}
            value={round(element.width)}
            onChange={(e) =>
              updateElement(element.clientId, { width: Number(e.target.value) || 0.1 })
            }
            className="w-full rounded-lg border px-2 py-1.5"
          />
        </Field>
        <Field label="H">
          <input
            type="number"
            step={0.1}
            min={0.1}
            value={round(element.height)}
            onChange={(e) =>
              updateElement(element.clientId, { height: Number(e.target.value) || 0.1 })
            }
            className="w-full rounded-lg border px-2 py-1.5"
          />
        </Field>
      </div>
      <Field label="Rotation °">
        <input
          type="number"
          value={round(element.rotation)}
          onChange={(e) =>
            updateElement(element.clientId, { rotation: Number(e.target.value) || 0 })
          }
          className="w-full rounded-lg border px-2 py-1.5"
        />
      </Field>
    </aside>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-[var(--muted)]">{label}</span>
      {children}
    </label>
  );
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}
