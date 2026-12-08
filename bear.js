// The baby polar bear, the hole it digs, and the cross: all 3D, so the page can turn them into
// characters exactly like the tree.
// Plain script (not a module), so the card also works when opened straight from disk.
window.makeProps = function (THREE, random) {
  const matte = color => new THREE.MeshLambertMaterial({ color, flatShading: true, emissive: new THREE.Color(color).multiplyScalar(0.1) });
  const flat = color => new THREE.MeshBasicMaterial({ color });
  const sphere = new THREE.SphereGeometry(1, 18, 14);
  const tuft = new THREE.TetrahedronGeometry(1);
  const dummy = new THREE.Object3D();

  function add(parent, geometry, material, [x, y, z], scale) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    if (scale) mesh.scale.set(...scale);
    parent.add(mesh);
    return mesh;
  }
  const ball = (parent, color, at, radii) => add(parent, sphere, matte(color), at, radii);

  // Little tufts of fur over an ellipsoid. `bare` leaves places such as the face smooth.
  function fur(parent, centre, radii, count, colors, size, bare, stretch) {
    const mesh = new THREE.InstancedMesh(tuft, new THREE.MeshLambertMaterial({ flatShading: true, emissive: 0x10141c }), count);
    let used = 0;
    for (let i = 0; i < count; i++) {
      const y = 1 - 2 * (i + 0.5) / count, r = Math.sqrt(1 - y * y), a = i * 2.39996;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (bare && bare(x, y, z)) continue;
      dummy.position.set(centre[0] + x * radii[0], centre[1] + y * radii[1], centre[2] + z * radii[2]);
      if (stretch) dummy.rotation.set((random() - 0.5) * 0.8, random() * 6.3, (random() - 0.5) * 0.8);
      else dummy.rotation.set(random() * 6.3, random() * 6.3, random() * 6.3);
      dummy.scale.setScalar(size * (0.75 + random() * 0.5));
      if (stretch) dummy.scale.multiply(new THREE.Vector3(...stretch));
      dummy.updateMatrix();
      mesh.setMatrixAt(used, dummy.matrix);
      mesh.setColorAt(used, new THREE.Color(colors[Math.floor(random() * colors.length)]));
      used++;
    }
    mesh.count = used;
    parent.add(mesh);
  }

  // ---- The bear (faces +z): a polar bear cub with a long muzzle and neck, heavy
  // haunches, broad paws with claws, and ivory fur that hangs in locks. ----
  const FUR = 0xc9cacb, DARK = 0x0c0c10, SKIN = 0x4a4c56, SCARF = 0xd6262f;
  const COATS = [0xd8d5c9, 0xc2c6cc, 0xe6e2d4, 0xadb5c4];
  const LIMB = 0xb4bac6, SHADES = [0xb4bac6, 0x9ea7b8, 0xc8c9c6];

  const root = new THREE.Group();   // where the bear is and which way it faces
  const body = new THREE.Group();   // squashes when it sits down
  root.add(body);
  const part = () => { const g = new THREE.Group(); body.add(g); return g; };
  const lock = [0.75, 1.9, 0.65];   // fur stretched into hanging locks

  const torso = part();
  ball(torso, FUR, [0, 0, 0], [0.37, 0.52, 0.36]);
  fur(torso, [0, 0, 0], [0.38, 0.53, 0.37], 760, COATS, 0.04, null, lock);
  for (const side of [-1, 1]) { // haunches and shoulders give the body its shape
    ball(torso, FUR, [side * 0.17, -0.25, -0.03], [0.24, 0.3, 0.28]);
    fur(torso, [side * 0.17, -0.25, -0.03], [0.25, 0.31, 0.29], 260, COATS, 0.038, null, lock);
    ball(torso, FUR, [side * 0.15, 0.2, -0.02], [0.22, 0.25, 0.25]);
    fur(torso, [side * 0.15, 0.2, -0.02], [0.23, 0.26, 0.26], 200, COATS, 0.036, null, lock);
  }

  const neck = part();
  ball(neck, LIMB, [0, 0, 0], [0.23, 0.5, 0.22]);
  fur(neck, [0, 0, 0], [0.24, 0.5, 0.23], 260, SHADES, 0.036, null, lock);

  const head = part();
  ball(head, FUR, [0, 0, 0], [0.34, 0.31, 0.33]);
  fur(head, [0, 0, 0], [0.35, 0.32, 0.34], 520, COATS, 0.032, (x, y, z) => z > 0.55 && y < 0.45, [0.8, 1.5, 0.7]);
  for (const side of [-1, 1]) { // small round ears, far back
    ball(head, FUR, [side * 0.24, 0.27, -0.07], [0.1, 0.11, 0.06]);
    ball(head, 0x7d8292, [side * 0.24, 0.27, -0.02], [0.05, 0.058, 0.025]);
    fur(head, [side * 0.24, 0.27, -0.08], [0.11, 0.12, 0.06], 60, COATS, 0.028, (x, y, z) => z > 0.3);
  }
  // a long muzzle that tapers to a broad black nose
  ball(head, 0xb4b5b4, [0, -0.07, 0.27], [0.2, 0.17, 0.22]);
  ball(head, 0xbebcb2, [0, -0.1, 0.43], [0.14, 0.12, 0.2]);
  ball(head, DARK, [0, -0.06, 0.62], [0.11, 0.08, 0.065]);
  add(head, new THREE.BoxGeometry(0.022, 0.07, 0.02), flat(DARK), [0, -0.14, 0.62]);
  add(head, new THREE.BoxGeometry(0.15, 0.024, 0.14), flat(SKIN), [0, -0.19, 0.51]);
  const eyes = [-1, 1].map(side => {
    const eye = new THREE.Group();
    eye.position.set(side * 0.145, 0.055, 0.315);
    head.add(eye);
    add(eye, sphere, flat(DARK), [0, 0, 0], [0.058, 0.05, 0.045]);
    add(eye, sphere, flat(0xdfe8ff), [-0.018, 0.016, 0.046], [0.015, 0.015, 0.008]);
    return eye;
  });

  // Limbs hang from their pivot, so turning the pivot swings them.
  function limb(length, thickness) {
    const g = part();
    const half = length / 2;
    ball(g, LIMB, [0, -half * 0.8, 0], [thickness * 1.1, half + thickness * 0.5, thickness * 1.15]);
    fur(g, [0, -half * 0.8, 0], [thickness * 1.12, half + thickness * 0.5, thickness * 1.17], 210, SHADES, 0.034, null, lock);
    ball(g, LIMB, [0, -length, 0.07], [thickness * 1.18, thickness * 0.75, thickness * 1.6]);
    ball(g, SKIN, [0, -length - thickness * 0.56, 0.08], [thickness * 0.62, thickness * 0.28, thickness * 0.8]);
    for (const toe of [-0.6, 0, 0.6]) ball(g, DARK, [toe * thickness, -length - thickness * 0.32, 0.07 + thickness * 1.55], [0.024, 0.024, 0.045]);
    return g;
  }
  const armL = limb(0.4, 0.14), armR = limb(0.4, 0.14);
  const legL = limb(0.36, 0.18), legR = limb(0.36, 0.18);

  const tail = part();
  ball(tail, FUR, [0, 0, 0], [0.09, 0.09, 0.1]);
  fur(tail, [0, 0, 0], [0.1, 0.1, 0.11], 60, COATS, 0.032);

  const scarf = part();
  add(scarf, new THREE.TorusGeometry(0.235, 0.08, 8, 24), matte(SCARF), [0, 0, 0]).rotation.x = Math.PI / 2;
  const scarfEnd = part();
  add(scarfEnd, new THREE.BoxGeometry(0.14, 0.34, 0.07), matte(SCARF), [0, -0.1, 0]).rotation.set(-0.2, 0, 0.22);
  add(scarfEnd, new THREE.BoxGeometry(0.15, 0.045, 0.08), flat(0xffe9e9), [0.045, -0.27, 0.04]).rotation.z = 0.22;

  // The neck always stretches from the shoulders to the head, whatever the pose.
  const up = new THREE.Vector3(0, 1, 0), from = new THREE.Vector3(), reach = new THREE.Vector3();
  function settle() {
    from.set(0, 0.24, 0).applyEuler(torso.rotation).add(torso.position);
    reach.copy(head.position).sub(from);
    neck.position.copy(from).addScaledVector(reach, 0.45);
    neck.scale.set(1, Math.max(0.5, reach.length() * 1.25), 1);
    neck.quaternion.setFromUnitVectors(up, reach.normalize());
    const upright = Math.min(1, Math.max(0, reach.y));
    scarf.position.copy(neck.position).addScaledVector(reach, 0.02);
    scarf.quaternion.copy(neck.quaternion);
    scarfEnd.position.copy(scarf.position);
    scarfEnd.position.x += 0.13;
    scarfEnd.position.y -= 0.24 - 0.14 * upright;
    scarfEnd.position.z += 0.05 + 0.23 * upright;
  }

  // ---- A bottle of cola (its mouth is at the origin) ----
  const bottle = new THREE.Group();
  body.add(bottle);
  const glass = new THREE.MeshPhongMaterial({ color: 0x8a3414, emissive: 0x3a1206, specular: 0xffffff, shininess: 50 });
  const tube = (top, bottom, height, material, y) => add(bottle, new THREE.CylinderGeometry(top, bottom, height, 14), material, [0, y, 0]);
  const empty = new THREE.MeshPhongMaterial({ color: 0xa9d6d0, emissive: 0x2c4a48, specular: 0xffffff, shininess: 80 });
  tube(0.052, 0.052, 0.04, matte(SCARF), -0.005);         // rim
  // slices of the bottle from its base to its mouth: [top, bottom, height, y]
  const slices = [
    [0.11, 0.1, 0.05, -0.55], [0.115, 0.11, 0.05, -0.5], [0.115, 0.115, 0.045, -0.323], [0.115, 0.115, 0.045, -0.278],
    [0.055, 0.115, 0.09, -0.21], [0.048, 0.055, 0.07, -0.13], [0.042, 0.048, 0.07, -0.06],
  ].map(([top, bottom, height, y]) => tube(top, bottom, height, glass, y));
  tube(0.122, 0.122, 0.13, matte(SCARF), -0.41);          // plain red label
  tube(0.124, 0.124, 0.026, flat(0xffffff), -0.41);
  // how much cola is left, from 1 (full) to 0; it empties from the base down
  const fill = level => slices.forEach((slice, i) => { slice.material = (i + 0.5) / slices.length > 1 - level ? glass : empty; });
  add(bottle, new THREE.BoxGeometry(0.022, 0.2, 0.02), flat(0xffd9c4), [-0.065, -0.27, 0.095]); // glint
  bottle.visible = false;

  // Each pose gives every part [x, y, z, turn about x, turn about z].
  const parts = { torso, head, armL, armR, legL, legR, tail };
  const POSES = {
    fours: {
      torso: [0, 0.73, -0.04, 1.48, 0], head: [0, 0.9, 0.74, 0.1, 0],
      armL: [-0.28, 0.55, 0.3, 0, -0.06], armR: [0.28, 0.55, 0.3, 0, 0.06],
      legL: [-0.29, 0.54, -0.33, 0, -0.06], legR: [0.29, 0.54, -0.33, 0, 0.06], tail: [0, 0.86, -0.52, 0, 0],
    },
    sit: {
      torso: [0, 0.54, -0.06, 0.1, 0], head: [0, 1.27, 0.14, 0.05, 0],
      armL: [-0.34, 0.78, 0.14, -0.55, -0.3], armR: [0.34, 0.78, 0.14, -0.55, 0.3],
      legL: [-0.24, 0.2, 0.14, -1.5, -0.32], legR: [0.24, 0.2, 0.14, -1.5, 0.32], tail: [0, 0.16, -0.4, 0, 0],
    },
    dig: {
      torso: [0, 0.66, -0.1, 1.9, 0], head: [0, 0.76, 0.72, 0.2, 0],
      armL: [-0.27, 0.47, 0.3, -0.35, -0.08], armR: [0.27, 0.47, 0.3, -0.35, 0.08],
      legL: [-0.3, 0.56, -0.34, 0.12, -0.08], legR: [0.3, 0.56, -0.34, 0.12, 0.08], tail: [0, 1.0, -0.52, 0, 0],
    },
  };

  const names = Object.keys(parts);
  // Blend from one pose to another; call this first, then add movement on top.
  function pose(from, to, t) {
    for (const name of names) {
      const a = POSES[from][name], b = POSES[to][name];
      const v = a.map((value, i) => value + (b[i] - value) * t);
      parts[name].position.set(v[0], v[1], v[2]);
      parts[name].rotation.set(v[3], 0, v[4]);
      parts[name].scale.set(1, 1, 1); // walking stretches the legs a little
    }
    body.scale.set(1, 1, 1);
    body.rotation.set(0, 0, 0);
    body.position.set(0, 0, 0);
    bottle.visible = false;
  }
  const blink = shut => eyes.forEach(eye => { eye.scale.y = shut ? 0.16 : 1; });

  // ---- The hole and its little heap of snow ----
  const pit = new THREE.Group();
  add(pit, new THREE.CircleGeometry(0.34, 28), flat(0x0b1a36), [0, 0.012, 0]).rotation.x = -Math.PI / 2;
  const glowing = flat(0xfff2c0);
  const light = add(pit, new THREE.CircleGeometry(0.26, 24), glowing, [0, 0.022, 0]);
  light.rotation.x = -Math.PI / 2;
  fur(pit, [0, 0.01, 0], [0.44, 0.07, 0.44], 420, [0x9fb4d8, 0xc9d4ee, 0x7f97c4], 0.05, (x, y, z) => y < -0.1 || x * x + z * z < 0.6);
  const heap = new THREE.Group(); // the snow that was dug out
  heap.position.set(-0.72, 0, -0.3);
  pit.add(heap);
  ball(heap, 0x9fb0d0, [0, 0, 0], [0.26, 0.14, 0.22]);
  fur(heap, [0, 0, 0], [0.28, 0.16, 0.24], 220, [0xb4c4e2, 0x8ea4cc, 0xdbe4fa], 0.05, (x, y) => y < -0.1);

  // ---- The cross: slender, with softly widening ends ----
  const cross = new THREE.Group();
  const gold = new THREE.MeshBasicMaterial({ color: 0xf7d47c });
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff });
  function arm(angle, length) {
    const thin = 0.065, wide = 0.11;
    const shape = new THREE.Shape(); // drawn pointing up
    shape.moveTo(-thin, 0);
    shape.bezierCurveTo(-thin, length * 0.6, -wide, length * 0.82, -wide, length);
    shape.quadraticCurveTo(0, length + wide, wide, length);
    shape.bezierCurveTo(wide, length * 0.82, thin, length * 0.6, thin, 0);
    const geometry = new THREE.ShapeGeometry(shape, 10);
    add(cross, geometry, gold, [0, 0, 0]).rotation.z = angle;
    add(cross, geometry, white, [0, 0, 0.01], [0.5, 0.82, 1]).rotation.z = angle;
  }
  arm(0, 0.44);
  arm(Math.PI / 2, 0.32);
  arm(-Math.PI / 2, 0.32);
  arm(Math.PI, 0.6);

  return { bear: { root, body, parts, pose, blink, bottle, fill, settle }, pit: { root: pit, light, heap }, cross };
};
