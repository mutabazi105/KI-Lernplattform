import * as THREE from 'three';

// Original mesh coordinates, before skinning; the new model is 1.8 metres tall.
export function targetAtRestPoint(point) {
  if (point.z < .015) return null;
  if (Math.abs(point.x) < .065 && point.y >= 1.34 && point.y <= 1.45) return 'motion';
  if (Math.abs(point.x) > .145) return null;
  if (point.y >= 1.205 && point.y < 1.315) return 'dashboard';
  if (point.y >= 1.085 && point.y < 1.205) return 'profile';
  return null;
}
export function targetAtHit(event) {
  const { object: mesh, face } = event;
  if (!mesh?.isSkinnedMesh || !face) return null;
  const indices = [face.a, face.b, face.c];
  const deformed = indices.map(index => mesh.getVertexPosition(index, new THREE.Vector3()));
  const local = mesh.worldToLocal(event.point.clone());
  const weights = THREE.Triangle.getBarycoord(local, ...deformed, new THREE.Vector3());
  if (!weights) return null;
  const rest = new THREE.Vector3();
  indices.forEach((index, i) => rest.addScaledVector(
    new THREE.Vector3().fromBufferAttribute(mesh.geometry.attributes.position, index), weights.getComponent(i)
  ));
  return targetAtRestPoint(rest);
}

export function sceneLayout(width, height, imageWidth = 1672, imageHeight = 941) {
  const scale = Math.max(width / imageWidth, height / imageHeight);
  // Match the image's bottom-aligned crop and keep the feet on the central stage.
  const foot = THREE.MathUtils.clamp(1 - .125 * imageHeight * scale / height, .76, .89);
  const aspect = width / height;
  const viewHeight = aspect < .8 ? 3.6 : aspect < 1.2 ? 3.05 : 2.75;
  return { viewHeight, cameraY: (foot - .5) * viewHeight, foot };
}
