import {
  CanvasTexture,
  Color,
  DoubleSide,
  DodecahedronGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type Object3D,
} from "three";
import { playerPalette } from "./palette";

type GroupRange = { start: number; count: number; materialIndex?: number };

const skin = new Color(playerPalette.skin);
const kitCoral = new Color(playerPalette.coral);
const kitIvory = new Color(playerPalette.ivory);
const kitNavy = new Color(playerPalette.navy);
const hair = new Color(playerPalette.hair);
const eyes = new Color(playerPalette.eyes);

function colorForVertex(materialName: string, x: number, y: number) {
  if (materialName === "Skin") {
    if (y <= 0.43) return kitNavy;
    if (y < 1.55) return y > 1.32 ? kitCoral : kitIvory;
    return skin;
  }
  if (materialName === "Shirt") {
    if (y > 3.82 && Math.abs(x) < 0.35) return kitNavy;
    return Math.abs(x) > 0.58 ? kitIvory : kitCoral;
  }
  if (materialName === "Pants") return Math.abs(x) > 0.35 ? kitCoral : kitIvory;
  if (materialName === "Socks") return kitNavy;
  if (materialName === "Hair") return hair;
  if (materialName === "Eyes") return eyes;
  return kitIvory;
}

/** Personalizes only the cloned model, leaving useGLTF's cached scene untouched. */
export function customizePlayerModel(model: Object3D) {
  model.traverse((child) => {
    if (!(child instanceof Mesh)) return;

    const sourceMaterials = Array.isArray(child.material) ? child.material : [child.material];
    const materials = sourceMaterials.map((source) => {
      const material = source.clone();
      if (material instanceof MeshStandardMaterial) {
        material.color.set(playerPalette.ivory);
        material.roughness = 0.72;
        material.metalness = 0;
      }
      material.vertexColors = true;
      return material;
    });
    child.material = Array.isArray(child.material) ? materials : (materials[0] ?? child.material);

    const geometry = child.geometry.clone();
    const position = geometry.getAttribute("position");
    const colors = new Float32Array(position.count * 3).fill(1);
    const groups: GroupRange[] = geometry.groups.length
      ? geometry.groups
      : [{ start: 0, count: geometry.index?.count ?? position.count, materialIndex: 0 }];

    for (const group of groups) {
      const materialName = sourceMaterials[group.materialIndex ?? 0]?.name ?? "";
      for (let offset = group.start; offset < group.start + group.count; offset += 1) {
        const vertex = geometry.index ? geometry.index.getX(offset) : offset;
        if (vertex >= position.count) continue;
        const color = colorForVertex(materialName, position.getX(vertex), position.getY(vertex));
        colors[vertex * 3] = color.r;
        colors[vertex * 3 + 1] = color.g;
        colors[vertex * 3 + 2] = color.b;
      }
    }

    geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
    child.geometry = geometry;
  });
}

function attachAtRestPose(model: Object3D, boneName: string, accessory: Object3D) {
  const bone = model.getObjectByName(boneName);
  if (!bone) return false;
  model.add(accessory);
  model.updateMatrixWorld(true);
  bone.attach(accessory);
  return true;
}

/** Adds Carlos's fringe and jersey print after the client-only scene has mounted. */
export function addPlayerAccessories(model: Object3D) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const context = canvas.getContext("2d");
  if (!context) return () => undefined;

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = playerPalette.ivory;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "700 92px Arial, sans-serif";
  context.fillText("LAGE", 256, 105);
  context.font = "900 350px Arial, sans-serif";
  context.fillText("17", 256, 390);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const numberGeometry = new PlaneGeometry(0.9, 1.12);
  const numberMaterial = new MeshBasicMaterial({
    map: texture,
    transparent: true,
    side: DoubleSide,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const number = new Mesh(numberGeometry, numberMaterial);
  number.position.set(0, 3.36, -0.415);
  number.rotation.y = Math.PI;
  number.renderOrder = 2;
  attachAtRestPose(model, "Torso", number);

  const fringe = new Group();
  const fringeGeometry = new DodecahedronGeometry(0.16, 0);
  const fringeMaterial = new MeshStandardMaterial({ color: playerPalette.hair, roughness: 0.9 });
  const tufts = [
    { position: [-0.18, 4.67, 0.2], scale: [0.9, 0.72, 0.65] },
    { position: [-0.06, 4.64, 0.25], scale: [0.95, 0.82, 0.7] },
    { position: [0.06, 4.65, 0.25], scale: [0.9, 0.78, 0.7] },
    { position: [0.18, 4.68, 0.2], scale: [0.9, 0.7, 0.65] },
  ] as const;
  for (const tuft of tufts) {
    const mesh = new Mesh(fringeGeometry, fringeMaterial);
    mesh.position.set(tuft.position[0], tuft.position[1], tuft.position[2]);
    mesh.scale.set(tuft.scale[0], tuft.scale[1], tuft.scale[2]);
    mesh.castShadow = true;
    fringe.add(mesh);
  }
  attachAtRestPose(model, "Head", fringe);

  return () => {
    number.removeFromParent();
    fringe.removeFromParent();
    numberGeometry.dispose();
    numberMaterial.dispose();
    texture.dispose();
    fringeGeometry.dispose();
    fringeMaterial.dispose();
  };
}

