// The same pictures for less work: small savings inside three.js, made once for everything in the game. Loaded before anything is built.
{
  const O = THREE.Object3D.prototype,
    B = THREE.Bone.prototype;
  // Most things stand still. three.js works out every place again for every picture; here only what moved, or stands on something that moved.
  // `at` keeps the numbers a place was last worked out from.
  const moved = (o) => {
    const a = (o._at ||= new Float64Array(10).fill(NaN)),
      p = o.position,
      q = o.quaternion,
      s = o.scale;
    if (a[0] === p.x && a[1] === p.y && a[2] === p.z && a[3] === q._x && a[4] === q._y && a[5] === q._z && a[6] === q._w && a[7] === s.x && a[8] === s.y && a[9] === s.z) return false;
    a[0] = p.x;
    a[1] = p.y;
    a[2] = p.z;
    a[3] = q._x;
    a[4] = q._y;
    a[5] = q._z;
    a[6] = q._w;
    a[7] = s.x;
    a[8] = s.y;
    a[9] = s.z;
    return true;
  };
  O._at = O._on = null;
  function place(force) {
    if (this.matrixAutoUpdate && moved(this)) this.updateMatrix();
    const up = this.parent;
    // hung on something else since the last time?
    if (this._on !== up) (this._on = up), (force = true);
    if (force || this.matrixWorldNeedsUpdate) {
      if (up === null) this.matrixWorld.copy(this.matrix);
      else this.matrixWorld.multiplyMatrices(up.matrixWorld, this.matrix);
      this.matrixWorldNeedsUpdate = false;
      force = true;
    }
    const L = this.children;
    for (let i = 0, n = L.length; i < n; i++) {
      const c = L[i];
      if (c.matrixWorldAutoUpdate === true && (c.visible === true || c.isBone === true)) c.updateMatrixWorld(force);
      else if (force === true) c.matrixWorldNeedsUpdate = true; // nobody sees it: it catches up when it is shown
    }
  }
  O.updateMatrixWorld = place;
  // A bone is nothing to look at: the renderer need not go through it unless something hangs on it, a hat or a tray.
  B.updateMatrixWorld = function (force) {
    place.call(this, force);
    const L = this.children;
    let see = false;
    for (let i = 0; i < L.length && !see; i++) see = !L[i].isBone || L[i].visible;
    this.visible = see;
  };
  // Is it in the picture? The same sum as three.js does, without passing it from hand to hand.
  THREE.Frustum.prototype.intersectsObject = function (o) {
    let b = o.boundingSphere;
    if (b === undefined) (b = o.geometry.boundingSphere) || (o.geometry.computeBoundingSphere(), (b = o.geometry.boundingSphere));
    else if (b === null) o.computeBoundingSphere(), (b = o.boundingSphere);
    const e = o.matrixWorld.elements,
      c = b.center,
      x = e[0] * c.x + e[4] * c.y + e[8] * c.z + e[12],
      y = e[1] * c.x + e[5] * c.y + e[9] * c.z + e[13],
      z = e[2] * c.x + e[6] * c.y + e[10] * c.z + e[14],
      r = -b.radius * Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10])),
      P = this.planes;
    for (let i = 0; i < 6; i++) {
      const p = P[i],
        n = p.normal;
      if (n.x * x + n.y * y + n.z * z + p.constant < r) return false;
    }
    return true;
  };
  // Shadows of people and of things take different programs: with a material each, three.js need not look the program up again at every change.
  THREE.SkinnedMesh.prototype.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
}
