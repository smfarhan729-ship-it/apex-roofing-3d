import * as THREE from 'three';

/**
 * Creates a realistic curved terracotta barrel tile geometry (extruded half-arch shell)
 */
export function createBarrelTileGeometry(
  radius = 0.125,
  thickness = 0.022,
  length = 0.44
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const segments = 12;

  for (let i = 0; i <= segments; i++) {
    const angle = Math.PI * (i / segments);
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius * 0.68;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }

  const innerR = radius - thickness;
  for (let i = segments; i >= 0; i--) {
    const angle = Math.PI * (i / segments);
    const x = Math.cos(angle) * innerR;
    const y = Math.sin(angle) * innerR * 0.68;
    shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 2,
    curveSegments: 12,
  });

  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a chamfered architectural ridge cap profile extruded along X.
 */
export function createRidgeCapGeometry(length = 4.6, span = 0.34, height = 0.12): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const thick = 0.024;
  shape.moveTo(-span, -height);
  shape.lineTo(0, 0);
  shape.lineTo(span, -height);
  shape.lineTo(span, -height - thick);
  shape.lineTo(0, -thick * 1.15);
  shape.lineTo(-span, -height - thick);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });

  geo.rotateY(Math.PI / 2);
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a standing-seam raised double-lock rib profile.
 */
export function createStandingSeamRibGeometry(
  length = 2.6,
  ribWidth = 0.036,
  ribHeight = 0.068
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const hw = ribWidth / 2;
  const topW = hw * 0.58;
  shape.moveTo(-hw, 0);
  shape.lineTo(-topW, ribHeight);
  shape.lineTo(topW, ribHeight);
  shape.lineTo(hw, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.002,
    bevelSegments: 1,
  });

  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a subtle triangular gable infill wall matched to a given half-span and pitch angle.
 */
export function createGableTriangleGeometry(halfSpan: number, pitchRad: number, thickness = 0.14): THREE.ExtrudeGeometry {
  const peakY = Math.tan(pitchRad) * halfSpan;
  const shape = new THREE.Shape();
  shape.moveTo(-halfSpan, 0);
  shape.lineTo(halfSpan, 0);
  shape.lineTo(0, peakY);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
  });

  // Keep X centered, Z centered, base at Y=0
  geo.translate(0, 0, -thickness / 2);
  geo.computeVertexNormals();
  return geo;
}
