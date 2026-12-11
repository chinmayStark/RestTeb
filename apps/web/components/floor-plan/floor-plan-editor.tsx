"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { getSocket } from "@/lib/socket";
import { PropertiesPanel } from "./properties-panel";
import { useFloorPlanStore } from "./store";
import { FloorPlanToolbar } from "./toolbar";
import type { AvailabilityRow, EditorElement, EditorTable, FloorMeta } from "./types";

const FloorPlanCanvas = dynamic(
  () => import("./canvas-scene").then((m) => m.FloorPlanCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center rounded-2xl border bg-white text-sm text-[var(--muted)]">
        Loading canvas…
      </div>
    ),
  },
);

type FloorSummary = { id: string; name: string; version: number };

export function FloorPlanEditor({ restaurantId }: { restaurantId: string }) {
  const [floors, setFloors] = useState<FloorSummary[]>([]);
  const [floorId, setFloorId] = useState<string>("");
  const [atLocal, setAtLocal] = useState(() => toLocalInput(new Date()));
  const [loading, setLoading] = useState(true);
  const [newFloorName, setNewFloorName] = useState("Main Floor");

  const loadFloor = useFloorPlanStore((s) => s.loadFloor);
  const setAvailability = useFloorPlanStore((s) => s.setAvailability);
  const setSaving = useFloorPlanStore((s) => s.setSaving);
  const setMessage = useFloorPlanStore((s) => s.setMessage);
  const markClean = useFloorPlanStore((s) => s.markClean);
  const message = useFloorPlanStore((s) => s.message);
  const meta = useFloorPlanStore((s) => s.meta);
  const tables = useFloorPlanStore((s) => s.tables);
  const elements = useFloorPlanStore((s) => s.elements);

  const refreshFloors = useCallback(async () => {
    try {
      const res = await fetch(`/api/restaurants/${restaurantId}/floors`);
      const json = await res.json();
      if (!json.success) {
        setMessage(json.message ?? "Failed to load floors");
        setFloors([]);
        return [];
      }
      const list = json.data as FloorSummary[];
      setFloors(list);
      setMessage(null);
      return list;
    } catch {
      setMessage("Failed to load floors");
      setFloors([]);
      return [];
    }
  }, [restaurantId, setMessage]);

  const loadLayout = useCallback(
    async (id: string) => {
      setLoading(true);
      const res = await fetch(`/api/restaurants/${restaurantId}/floors/${id}/layout`);
      const json = await res.json();
      setLoading(false);
      if (!json.success) {
        setMessage(json.message ?? "Failed to load layout");
        return;
      }
      const floor = json.data;
      const mappedMeta: FloorMeta = {
        id: floor.id,
        restaurantId: floor.restaurantId,
        name: floor.name,
        width: floor.width,
        height: floor.height,
        gridSize: floor.gridSize,
        backgroundColor: floor.backgroundColor,
        version: floor.version,
      };
      const mappedTables: EditorTable[] = (floor.tables ?? []).map(
        (t: Record<string, unknown>, i: number) => ({
          clientId: `db-table-${String(t.id) ?? i}`,
          id: String(t.id),
          tableNumber: String(t.tableNumber),
          seatingCapacity: Number(t.seatingCapacity),
          section: (t.section as EditorTable["section"]) ?? "INDOOR",
          tableType: (t.tableType as EditorTable["tableType"]) ?? "REGULAR",
          shape: (t.shape as EditorTable["shape"]) ?? "RECTANGLE",
          status: (t.status as EditorTable["status"]) ?? "ACTIVE",
          positionX: Number(t.positionX ?? 1 + i * 2),
          positionY: Number(t.positionY ?? 1),
          width: Number(t.width ?? 1.2),
          height: Number(t.height ?? 1.2),
          rotation: Number(t.rotation ?? 0),
        }),
      );
      const mappedElements: EditorElement[] = (floor.elements ?? []).map(
        (e: Record<string, unknown>, i: number) => ({
          clientId: `db-el-${String(e.id) ?? i}`,
          id: String(e.id),
          elementType: e.elementType as EditorElement["elementType"],
          label: (e.label as string | null) ?? null,
          x: Number(e.x),
          y: Number(e.y),
          width: Number(e.width),
          height: Number(e.height),
          rotation: Number(e.rotation ?? 0),
        }),
      );
      loadFloor({ meta: mappedMeta, tables: mappedTables, elements: mappedElements });
    },
    [restaurantId, loadFloor, setMessage],
  );

  const refreshAvailability = useCallback(async () => {
    if (!floorId) return;
    const at = new Date(atLocal);
    const res = await fetch(
      `/api/restaurants/${restaurantId}/floors/${floorId}/availability?at=${encodeURIComponent(at.toISOString())}`,
    );
    const json = await res.json();
    if (json.success) {
      setAvailability(json.data as AvailabilityRow[]);
    }
  }, [atLocal, floorId, restaurantId, setAvailability]);

  useEffect(() => {
    void (async () => {
      const list = await refreshFloors();
      if (list[0]) {
        setFloorId(list[0].id);
      } else {
        setLoading(false);
      }
    })();
  }, [refreshFloors]);

  useEffect(() => {
    if (!floorId) return;
    void loadLayout(floorId);
  }, [floorId, loadLayout]);

  useEffect(() => {
    if (!floorId) return;
    void refreshAvailability();
  }, [floorId, refreshAvailability]);

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    (async () => {
      try {
        const socket = await getSocket();
        socket.emit("restaurant:join", { restaurantId, room: "staff" });
        socket.emit("restaurant:join", { restaurantId, room: "managers" });
        const onChange = () => void refreshAvailability();
        socket.on("table:availability_changed", onChange);
        socket.on("table:occupied", onChange);
        socket.on("table:released", onChange);
        socket.on("reservation:created", onChange);
        socket.on("reservation:cancelled", onChange);
        socket.on("floor:layout_updated", onChange);
        cleanup = () => {
          socket.off("table:availability_changed", onChange);
          socket.emit("restaurant:leave", { restaurantId });
        };
      } catch {
        /* sockets optional */
      }
    })();
    return () => cleanup?.();
  }, [restaurantId, refreshAvailability]);

  async function createFloor() {
    const res = await fetch(`/api/restaurants/${restaurantId}/floors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newFloorName || "Main Floor" }),
    });
    const json = await res.json();
    if (!json.success) {
      setMessage(json.message);
      return;
    }
    await refreshFloors();
    setFloorId(json.data.id);
  }

  async function saveLayout() {
    if (!meta || !floorId) return;
    setSaving(true);
    setMessage(null);
    const res = await fetch(`/api/restaurants/${restaurantId}/floors/${floorId}/layout`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        expectedVersion: meta.version,
        width: meta.width,
        height: meta.height,
        gridSize: meta.gridSize,
        elements: elements.map((e) => ({
          elementType: e.elementType,
          label: e.label,
          x: e.x,
          y: e.y,
          width: e.width,
          height: e.height,
          rotation: e.rotation,
        })),
        tables: tables.map((t) => ({
          id: t.id,
          tableNumber: t.tableNumber,
          seatingCapacity: t.seatingCapacity,
          section: t.section,
          tableType: t.tableType,
          shape: t.shape,
          status: t.status,
          positionX: t.positionX,
          positionY: t.positionY,
          width: t.width,
          height: t.height,
          rotation: t.rotation,
        })),
      }),
    });
    const json = await res.json();
    setSaving(false);
    if (!json.success) {
      setMessage(json.message ?? "Save failed");
      return;
    }
    markClean(json.data.version);
    setMessage("Layout saved");
    await loadLayout(floorId);
    await refreshAvailability();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          Floor
          <select
            value={floorId}
            onChange={(e) => setFloorId(e.target.value)}
            className="mt-1 block min-w-[200px] rounded-xl border border-[var(--border)] px-3 py-2"
          >
            {floors.length === 0 ? <option value="">No floors yet</option> : null}
            {floors.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Availability at
          <input
            type="datetime-local"
            value={atLocal}
            onChange={(e) => setAtLocal(e.target.value)}
            className="mt-1 block rounded-xl border border-[var(--border)] px-3 py-2"
          />
        </label>
        <div className="flex items-end gap-2">
          <input
            value={newFloorName}
            onChange={(e) => setNewFloorName(e.target.value)}
            placeholder="New floor name"
            className="rounded-xl border border-[var(--border)] px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => void createFloor()}
            className="rounded-xl border border-[var(--border)] px-3 py-2 text-sm"
          >
            Create floor
          </button>
        </div>
      </div>

      {floorId ? (
        <>
          <FloorPlanToolbar
            onSave={() => void saveLayout()}
            onRefreshAvailability={() => void refreshAvailability()}
          />
          <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
            <div className="h-[min(70vh,720px)] min-h-[420px]">
              {loading ? (
                <div className="flex h-full items-center justify-center rounded-2xl border bg-white text-sm">
                  Loading layout…
                </div>
              ) : (
                <FloorPlanCanvas />
              )}
            </div>
            <PropertiesPanel />
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-[var(--muted)]">
            <Legend color="#22c55e" label="Available" />
            <Legend color="#f59e0b" label="Reserved" />
            <Legend color="#ef4444" label="Occupied" />
            <Legend color="#94a3b8" label="Maintenance" />
          </div>
        </>
      ) : (
        <p className="rounded-2xl border bg-white p-6 text-sm text-[var(--muted)]">
          Create a floor to start designing the layout.
        </p>
      )}

      {message ? <p className="text-sm text-slate-700">{message}</p> : null}
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: color }} />
      {label}
    </span>
  );
}

function toLocalInput(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
