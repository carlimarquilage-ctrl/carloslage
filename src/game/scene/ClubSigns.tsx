import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";
import { terraces } from "../data/village";

// Painted fascia on the entrance side of the two stands.
function Fascia({ x, label }: { x: number; label: string }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 112;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "#145966";
    c.fillRect(0, 0, 512, 112);
    c.fillStyle = "#ffbc52";
    c.fillRect(10, 6, 492, 4);
    c.fillRect(10, 102, 492, 4);
    c.textAlign = "center";
    c.fillStyle = "#fff6d5";
    c.font = "900 49px Georgia, serif";
    c.fillText(label, 256, 73, 412);
    for (const side of [-1, 1]) {
      c.save();
      c.translate(256 + side * 225, 56);
      c.rotate(Math.PI / 4);
      c.fillRect(-9, -9, 18, 18);
      c.restore();
    }
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, [label]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={[x, 2.48, 14.26]}>
      <planeGeometry args={[3.56, 0.78]} />
      <meshStandardMaterial map={texture} roughness={0.82} />
    </mesh>
  );
}

export function ClubSigns() {
  return (
    <>
      {terraces.map((x) => (
        <Fascia key={x} x={x} label={x < 0 ? "VILLA DEL SOL" : "LAGE   •   17"} />
      ))}
    </>
  );
}
