import { useEffect, useMemo } from "react";
import { CanvasTexture, MirroredRepeatWrapping, PlaneGeometry, SRGBColorSpace } from "three";
import { elevation, fountains } from "../data/village";

type GroundProps = {
  compact: boolean;
  layout: Record<string, [number, number, ...unknown[]][]>;
};

// Bake paths, turf and soft contact occlusion once, including on devices without shadows.
function paint({ compact, layout }: GroundProps) {
  const canvas = document.createElement("canvas");
  const size = compact ? 1024 : 2048;
  canvas.width = canvas.height = size;
  const c = canvas.getContext("2d")!;
  c.translate(size / 2, size / 2);
  c.scale(size / 52, size / 52);
  let seed = 99;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function rect(x: number, z: number, w: number, d: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, z, w, d);
  }
  function wash(x: number, z: number, w: number, d: number, color: string) {
    c.save();
    c.translate(x, z);
    c.scale(w, d);
    const gradient = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "transparent");
    c.fillStyle = gradient;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  rect(-26, -26, 52, 52, "#85a55c");
  for (let i = 0; i < 340; i++)
    wash(
      random() * 52 - 26,
      random() * 52 - 26,
      1 + random() * 5,
      1 + random() * 4,
      i % 2 ? "#42795183" : "#c6ca566e",
    );
  c.lineJoin = "round";
  c.lineCap = "round";
  for (const [color, width] of [
    ["#967b56", 2.55],
    ["#fcdfab", 2.42],
    ["#cb7950", 2.19],
    ["#eabd87", 2.02],
  ] as const) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.beginPath();
    c.moveTo(0, -14);
    c.lineTo(0, 0);
    c.moveTo(0, 11);
    c.lineTo(0, 19);
    for (const side of [-1, 1]) {
      c.moveTo(0, -3);
      c.lineTo(side * 15, -3);
      c.moveTo(side * 9, -3);
      c.lineTo(side * 9, 12);
      c.quadraticCurveTo(side * 9, 16, side * 6, 16);
      c.lineTo(0, 16);
      c.moveTo(side * 6, 6);
      c.lineTo(side * 14, 6);
    }
    c.moveTo(-10, -3);
    c.lineTo(-10, -8);
    c.moveTo(12, -3);
    c.lineTo(12, -9);
    c.moveTo(9, 3);
    c.lineTo(15, 3);
    c.moveTo(8, 14);
    c.lineTo(13, 14);
    for (const x of fountains) {
      c.moveTo(x + 1.72, -3);
      c.arc(x, -3, 1.72, 0, Math.PI * 2);
    }
    c.stroke();
  }
  for (const x of fountains) {
    for (let i = 0; i < 36; i++) {
      c.save();
      c.translate(x, -3);
      c.rotate((i * Math.PI) / 18);
      rect(-0.088, 1.39, 0.176, 0.29, i % 2 ? "#287f83" : "#fff1bc");
      c.restore();
    }
  }
  rect(-6.42, 0.58, 12.84, 10.84, "#397955");
  for (let i = 0; i < 10; i++) rect(-6 + i * 1.2, 1, 1.2, 10, i % 2 ? "#60aa64" : "#52a064");
  c.strokeStyle = "#fff8dd";
  c.lineWidth = 0.075;
  c.strokeRect(-6, 1, 12, 10);
  rect(-0.035, 1, 0.07, 10, "#fff8dd");
  for (const side of [-1, 1]) {
    c.strokeRect(6 * side, 3.1, -side * 2.1, 5.8);
    c.strokeRect(6 * side, 4.12, -side * 0.93, 3.76);
    c.beginPath();
    c.arc(side * 4.45, 6, 1.2, side > 0 ? 2.05 : -1.09, side > 0 ? 4.23 : 1.09);
    c.stroke();
    rect(side * 4.45 - 0.08, 5.92, 0.16, 0.16, "#fff8dd");
  }
  c.beginPath();
  c.arc(0, 6, 1.48, 0, Math.PI * 2);
  c.stroke();
  for (let i = 0; i < size * 32; i++) {
    rect(
      random() * 52 - 26,
      random() * 52 - 26,
      0.035,
      0.035 + random() * 0.085,
      i % 2 ? "#fff4af36" : "#25442c26",
    );
  }
  for (const [name, items] of Object.entries(layout)) {
    if (name === "Hill" || name === "Tuft") continue;
    const large = ["Club", "Academy", "Gallery", "Paseo", "Terrace", "Radio", "Casa"].includes(
      name,
    );
    for (const [x, z] of items) {
      const r = large
        ? 3.8
        : name === "Font" || name === "Canopy"
          ? 2.1
          : name === "Lamp"
            ? 0.55
            : 1.14;
      wash(x, z, r * 1.15, r * 0.88, large ? "#352122ef" : "#18352995");
      wash(x, z, r * 0.88, r * 0.64, "#35262583");
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = MirroredRepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = compact ? 1 : 4;
  return texture;
}

function terrain() {
  const geometry = new PlaneGeometry(62, 62, 62, 62).rotateX(-Math.PI / 2);
  const position = geometry.getAttribute("position");
  const uv = geometry.getAttribute("uv");
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      z = position.getZ(i);
    position.setY(i, elevation(x, z));
    uv.setXY(i, 0.5 + x / 52, 0.5 - z / 52);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function Ground({ compact, layout }: GroundProps) {
  const land = useMemo(terrain, []);
  const texture = useMemo(() => paint({ compact, layout }), [compact, layout]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <>
      <mesh geometry={land} receiveShadow>
        <meshStandardMaterial map={texture} roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.13}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#53acb0" roughness={0.42} />
      </mesh>
    </>
  );
}
