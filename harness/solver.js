// BFS solver — verifies every level in game/levels.js is solvable and prints
// the shortest solution length. Run: node harness/solver.js
const LEVELS = require("../game/levels.js");

function solve(rows) {
  const walls = new Set(), targets = new Set();
  let boxes = [], player = null;
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x], key = x + "," + y;
      if (ch === "#") walls.add(key);
      if (ch === "." || ch === "*" || ch === "+") targets.add(key);
      if (ch === "$" || ch === "*") boxes.push(key);
      if (ch === "@" || ch === "+") player = key;
    }
  });
  const DIRS = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
  const k = (x, y) => x + "," + y;
  const parse = (key) => key.split(",").map(Number);
  const stateKey = (p, bs) => p + "|" + [...bs].sort().join(";");

  const start = { p: player, bs: new Set(boxes) };
  const seen = new Set([stateKey(start.p, start.bs)]);
  let queue = [{ ...start, moves: 0 }];

  while (queue.length) {
    const next = [];
    for (const { p, bs, moves } of queue) {
      if ([...bs].every((b) => targets.has(b))) return moves;
      const [px, py] = parse(p);
      for (const [dx, dy] of Object.values(DIRS)) {
        const nx = px + dx, ny = py + dy, nKey = k(nx, ny);
        if (walls.has(nKey)) continue;
        let nbs = bs;
        if (bs.has(nKey)) {
          const bKey = k(nx + dx, ny + dy);
          if (walls.has(bKey) || bs.has(bKey)) continue;
          nbs = new Set(bs); nbs.delete(nKey); nbs.add(bKey);
        }
        const sk = stateKey(nKey, nbs);
        if (seen.has(sk)) continue;
        seen.add(sk);
        next.push({ p: nKey, bs: nbs, moves: moves + 1 });
      }
    }
    queue = next;
  }
  return -1;
}

let allOk = true;
LEVELS.forEach((rows, i) => {
  const n = solve(rows);
  const ok = n >= 0;
  if (!ok) allOk = false;
  console.log(`Level ${i + 1}: ${ok ? `solvable in ${n} moves` : "UNSOLVABLE ✗"}`);
});
process.exit(allOk ? 0 : 1);
