// The jewel: an eight-pointed gold star that starts as a closed bud and opens. Both sides are finished, so it can turn all the way round.
import * as T from 'three';

function facet(points, faces) {          // flat-faced piece from corner points
  const v = []; faces.forEach((f) => { for (let i = 1; i < f.length - 1; i++) v.push(...points[f[0]], ...points[f[i]], ...points[f[i + 1]]); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
}
// kite lying along +y, raised in the middle, open or closed at the back
const kite = (y0, y1, y2, w, h, z = 0) => facet([[0, y0, z], [w, y1, z], [0, y2, z], [-w, y1, z], [0, y1, z + h], [0, y1, z - h * .5]], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [1, 0, 5], [2, 1, 5], [3, 2, 5], [0, 3, 5]]);

export function studio(R) {              // soft boxes for the gold to reflect
  const S = new T.Scene, P = new T.PMREMGenerator(R), box = (c, k, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); S.add(m); };
  S.background = new T.Color('#7a5230');
  box('#fff2d8', 9, 0, 9, 3, 7, 3, .1); box('#ffe0b0', 7, -8, 2, 5, 2, 7, .1); box('#cfe0ff', 5, 8, 3, 3, 1.4, 8, .1); box('#ff9a4a', 3, 0, -8, 4, 9, 2, .1);
  box('#fff8ea', 11, 3, 3, 9, 1.6, 1.6, .1); box('#ffd08a', 4, -3, -2, 9, 3, 1, .1); box('#ffffff', 5, 0, 3, -9, 8, 2, .1); box('#ffb870', 4, 6, -3, -7, 2, 5, .1);
  const t = P.fromScene(S, .025).texture; P.dispose(); return t;
}

export function makeStar(env) {
  const std = (o) => new T.MeshStandardMaterial({ envMap: env, metalness: 1, roughness: .2, ...o }), phy = (o) => new T.MeshPhysicalMaterial({ envMap: env, metalness: .15, roughness: .08, clearcoat: 1, clearcoatRoughness: .04, flatShading: true, ...o });
  const gold = std({ color: '#ffc04a', roughness: .27 }), pale = std({ color: '#ffdf9e', roughness: .20 }), ruby = phy({ color: '#b3062c', emissive: '#5a0010', emissiveIntensity: .5 }), green = phy({ color: '#04724a', emissive: '#003a22', emissiveIntensity: .5 }),
    pearl = new T.MeshPhysicalMaterial({ envMap: env, color: '#fff3e6', roughness: .22, metalness: 0, sheen: 1, sheenColor: '#ffc9d6', clearcoat: .8, clearcoatRoughness: .2 }), ice = std({ color: '#ffffff', roughness: .02, flatShading: true, envMapIntensity: 1.7 });
  const root = new T.Group, body = new T.Group, rays = []; root.add(body);
  const add = (g, m, to, x = 0, y = 0, z = 0) => { const e = new T.Mesh(g, m); e.position.set(x, y, z); to.add(e); return e; };
  const ball = new T.SphereGeometry(1, 16, 12), beads = (to, mat, list) => { const m = new T.InstancedMesh(ball, mat, list.length), q = new T.Matrix4; list.forEach(([x, y, z, r], i) => m.setMatrixAt(i, q.makeScale(r, r, r).setPosition(x, y, z))); m.frustumCulled = false; to.add(m); };
  const line = (a, b, n, r, z) => Array.from({ length: n }, (_, i) => { const t = (i + .5) / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z * (1 - t * .55), r * (1 - t * .45)]; });
  const G = { long: kite(.34, .70, 1.62, .235, .13), gem: kite(.60, .72, .98, .060, .05, .108), short: kite(.36, .66, 1.16, .20, .10), inlay: kite(.56, .67, .86, .050, .045, .078), petal: kite(.10, .34, .56, .125, .075, .10), petal2: kite(.06, .24, .42, .10, .07, .17) };
  const pivot = (a, r) => { const p = new T.Group, q = new T.Group; p.rotation.z = a; q.position.y = r; p.add(q); body.add(p); const s = new T.Group; s.position.y = -r; q.add(s); return { q, s }; };
  for (let i = 0; i < 8; i++) {
    const L = pivot(i * Math.PI / 4, .40), S = pivot((i + .5) * Math.PI / 4, .40);
    add(G.long, gold, L.s); add(G.short, pale, S.s);
    for (const k of [1, -1]) {           // front and back
      const f = new T.Group, h = new T.Group; f.rotation.y = h.rotation.y = k > 0 ? 0 : Math.PI; L.s.add(f); S.s.add(h);
      add(G.gem, i % 2 ? green : ruby, f); add(G.inlay, i % 2 ? ruby : green, h);
      if (k > 0) beads(f, pearl, [...line([.235, .72], [.02, 1.60], 11, .023, .012), ...line([-.235, .72], [-.02, 1.60], 11, .023, .012)]);
    }
    beads(L.s, pearl, [[0, 1.67, 0, .046]]); beads(S.s, gold, [[0, 1.19, 0, .034]]);
    rays.push({ ...L, k: 1 }, { ...S, k: .82 });
  }
  for (const k of [1, -1]) {
    const f = new T.Group; f.rotation.y = k > 0 ? 0 : Math.PI; body.add(f);
    add(new T.TorusGeometry(.47, .042, 14, 72), gold, f, 0, 0, .10); add(new T.CylinderGeometry(.45, .50, .10, 64).rotateX(Math.PI / 2), gold, f, 0, 0, .05);
    beads(f, pearl, Array.from({ length: 32 }, (_, i) => { const a = i / 32 * Math.PI * 2; return [Math.cos(a) * .405, Math.sin(a) * .405, .115, .031]; }));
    beads(f, gold, Array.from({ length: 56 }, (_, i) => { const a = i / 56 * Math.PI * 2; return [Math.cos(a) * .525, Math.sin(a) * .525, .07, .018]; }));
    for (let i = 0; i < 12; i++) { const p = add(G.petal, i % 3 ? pale : ruby, f); p.rotation.z = i * Math.PI / 6; p.scale.setScalar(.62); p.position.z = .06; }
    for (let i = 0; i < 8; i++) { const p = add(G.petal2, pale, f); p.rotation.z = (i + .5) * Math.PI / 4; p.scale.setScalar(.60); p.position.z = .10; }
    // the diamond: a round cut stone
    const dia = new T.LatheGeometry([[0, .125], [.075, .125], [.125, .082], [.15, .03], [.15, 0]].map(([x, y]) => new T.Vector2(x, y)), 12).toNonIndexed(); dia.computeVertexNormals(); dia.rotateX(Math.PI / 2);
    add(dia, ice, f, 0, 0, .20); add(new T.TorusGeometry(.155, .017, 10, 40), gold, f, 0, 0, .205);
  }
  // loop above, pearl drop below
  const drop = new T.Group; drop.position.y = -1.70; root.add(drop);
  add(new T.TorusGeometry(.05, .014, 8, 24), gold, drop, 0, -.03, 0); add(new T.ConeGeometry(.075, .10, 20, 1), gold, drop, 0, -.12, 0);
  beads(drop, pearl, [[0, -.24, 0, .098], [0, -.37, 0, .034]]); const tear = add(new T.SphereGeometry(.09, 10, 8), ruby, drop, 0, -.52, 0); tear.scale.set(.8, 1.5, .8);
  const hook = new T.Group; root.add(hook); add(new T.TorusGeometry(.075, .02, 10, 32), gold, hook, 0, 1.79, 0);
  const chain = []; for (let i = 0; i < 60; i++) chain.push([0, 1.90 + i * .085, 0, i % 2 ? .022 : .030]); beads(hook, gold, chain);
  return {
    root, body, drop, hook, mats: [gold, pale, ruby, green, pearl, ice],
    open(k) {                            // 0 = bud, 1 = star
      rays.forEach(({ q, k: s }, i) => { const t = T.MathUtils.clamp(k * 1.35 - (i % 16) / 16 * .35, 0, 1), e = 1 - Math.pow(1 - t, 3); q.rotation.x = (1 - e) * 1.28 * s; const z = .80 + .20 * e; q.scale.set(z, z, z); });
      drop.position.y = -1.70 + (1 - k) * .62; hook.position.y = -(1 - k) * .72;
    },
    glow(v) { ruby.emissiveIntensity = .4 + v * 1.8; green.emissiveIntensity = .4 + v * 1.8; },
  };
}
