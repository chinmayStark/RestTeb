"use client";

import { useMemo, useRef } from "react";
import { Canvas, ThreeEvent, useThree } from "@react-three/fiber";
import { MapControls, OrthographicCamera, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { useFloorPlanStore } from "./store";
import { ELEMENT_COLORS, STATE_COLORS, type EditorElement, type EditorTable } from "./types";

function FloorGrid() {
  const meta = useFloorPlanStore((s) => s.meta);
  if (!meta) return null;
  return (
    <gridHelper
      args={[Math.max(meta.width, meta.height), Math.max(meta.width, meta.height), "#cbd5e1", "#e2e8f0"]}
      rotation={[Math.PI / 2, 0, 0]}
      position={[meta.width / 2, meta.height / 2, -0.01]}
    />
  );
}

function FloorPlane() {
  const meta = useFloorPlanStore((s) => s.meta);
  const tool = useFloorPlanStore((s) => s.tool);
  const addTable = useFloorPlanStore((s) => s.addTable);
  const addElement = useFloorPlanStore((s) => s.addElement);
  const setSelection = useFloorPlanStore((s) => s.setSelection);
  if (!meta) return null;

  const color = meta.backgroundColor ?? "#F8F6F0";

  function onPointerDown(e: ThreeEvent<PointerEvent>) {
    if (e.button !== 0) return;
    e.stopPropagation();
    const point = e.point;
    if (tool === "select" || tool === "pan") {
      setSelection(null);
      return;
    }
    if (tool === "table") {
      addTable({
        positionX: point.x - 0.6,
        positionY: point.y - 0.6,
      });
      return;
    }
    addElement(tool, {
      x: point.x - 0.5,
      y: point.y - 0.5,
    });
  }

  return (
    <mesh position={[meta.width / 2, meta.height / 2, 0]} onPointerDown={onPointerDown}>
      <planeGeometry args={[meta.width, meta.height]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

function TableMesh({ table }: { table: EditorTable }) {
  const selection = useFloorPlanStore((s) => s.selection);
  const setSelection = useFloorPlanStore((s) => s.setSelection);
  const updateTable = useFloorPlanStore((s) => s.updateTable);
  const availability = useFloorPlanStore((s) => s.availability);
  const viewMode = useFloorPlanStore((s) => s.viewMode);
  const drag = useRef<{ ox: number; oy: number } | null>(null);

  const selected = selection?.kind === "table" && selection.clientId === table.clientId;
  const state = (table.id && availability[table.id]) || "AVAILABLE";
  const fill = STATE_COLORS[state];
  const isRound = table.shape === "ROUND" || table.shape === "OVAL";
  const depth = viewMode === "3d" ? 0.75 : 0.05;
  const cx = table.positionX + table.width / 2;
  const cy = table.positionY + table.height / 2;

  return (
    <group
      position={[cx, cy, depth / 2]}
      rotation={[0, 0, THREE.MathUtils.degToRad(table.rotation)]}
      onPointerDown={(e) => {
        e.stopPropagation();
        setSelection({ kind: "table", clientId: table.clientId });
        drag.current = {
          ox: e.point.x - table.positionX,
          oy: e.point.y - table.positionY,
        };
        (e.target as unknown as { setPointerCapture?: (id: number) => void }).setPointerCapture?.(
          e.pointerId,
        );
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        e.stopPropagation();
        updateTable(table.clientId, {
          positionX: e.point.x - drag.current.ox,
          positionY: e.point.y - drag.current.oy,
        });
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
    >
      <mesh rotation={isRound ? [Math.PI / 2, 0, 0] : [0, 0, 0]}>
        {isRound ? (
          <cylinderGeometry
            args={[
              Math.max(table.width, table.height) / 2,
              Math.max(table.width, table.height) / 2,
              depth,
              32,
            ]}
          />
        ) : (
          <boxGeometry args={[table.width, table.height, depth]} />
        )}
        <meshStandardMaterial
          color={fill}
          transparent
          opacity={0.9}
          emissive={selected ? "#14532d" : "#000000"}
          emissiveIntensity={selected ? 0.35 : 0}
        />
      </mesh>
    </group>
  );
}

function ElementMesh({ element }: { element: EditorElement }) {
  const selection = useFloorPlanStore((s) => s.selection);
  const setSelection = useFloorPlanStore((s) => s.setSelection);
  const updateElement = useFloorPlanStore((s) => s.updateElement);
  const viewMode = useFloorPlanStore((s) => s.viewMode);
  const drag = useRef<{ ox: number; oy: number } | null>(null);

  const selected =
    selection?.kind === "element" && selection.clientId === element.clientId;
  const color = ELEMENT_COLORS[element.elementType];
  const depth =
    viewMode === "3d"
      ? element.elementType === "WALL"
        ? 2.2
        : 0.6
      : 0.04;
  const cx = element.x + element.width / 2;
  const cy = element.y + element.height / 2;

  return (
    <group
      position={[cx, cy, depth / 2]}
      rotation={[0, 0, THREE.MathUtils.degToRad(element.rotation)]}
      onPointerDown={(e) => {
        e.stopPropagation();
        setSelection({ kind: "element", clientId: element.clientId });
        drag.current = { ox: e.point.x - element.x, oy: e.point.y - element.y };
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        e.stopPropagation();
        updateElement(element.clientId, {
          x: e.point.x - drag.current.ox,
          y: e.point.y - drag.current.oy,
        });
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
    >
      <mesh>
        <boxGeometry args={[element.width, element.height, depth]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={element.elementType === "AREA" ? 0.35 : 0.95}
          emissive={selected ? "#1e3a8a" : "#000000"}
          emissiveIntensity={selected ? 0.3 : 0}
        />
      </mesh>
    </group>
  );
}

function SceneContent() {
  const tables = useFloorPlanStore((s) => s.tables);
  const elements = useFloorPlanStore((s) => s.elements);
  const viewMode = useFloorPlanStore((s) => s.viewMode);
  const meta = useFloorPlanStore((s) => s.meta);
  const { size } = useThree();

  const camZ = useMemo(() => {
    if (!meta) return 40;
    return Math.max(meta.width, meta.height) * 1.2;
  }, [meta]);

  return (
    <>
      {viewMode === "2d" ? (
        <OrthographicCamera
          makeDefault
          position={[meta ? meta.width / 2 : 0, meta ? meta.height / 2 : 0, 50]}
          zoom={Math.min(size.width, size.height) / (Math.max(meta?.width ?? 40, meta?.height ?? 30) * 1.2)}
          near={0.1}
          far={200}
        />
      ) : (
        <PerspectiveCamera
          makeDefault
          position={[meta ? meta.width * 0.6 : 20, meta ? -meta.height * 0.4 : -10, camZ * 0.55]}
          fov={45}
          near={0.1}
          far={500}
        />
      )}
      <ambientLight intensity={0.85} />
      <directionalLight position={[20, -10, 30]} intensity={0.8} />
      <FloorPlane />
      <FloorGrid />
      {elements.map((el) => (
        <ElementMesh key={el.clientId} element={el} />
      ))}
      {tables.map((t) => (
        <TableMesh key={t.clientId} table={t} />
      ))}
      <MapControls
        enableRotate={viewMode === "3d"}
        enableDamping
        dampingFactor={0.12}
        screenSpacePanning
      />
    </>
  );
}

export function FloorPlanCanvas() {
  return (
    <div className="h-full w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[#eef2f7]">
      <Canvas orthographic={false} gl={{ antialias: true }} dpr={[1, 2]}>
        <SceneContent />
      </Canvas>
    </div>
  );
}
