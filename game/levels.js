// Sokoban levels. Symbols: # wall, space floor, @ player, $ box, . target,
// * box on target, + player on target. All levels verified solvable by solver.js.
const LEVELS = [
  // L1 — one box, one straight push
  [
    "#######",
    "#     #",
    "# @$. #",
    "#     #",
    "#######",
  ],
  // L2 — one box, must walk around to push left
  [
    "########",
    "#      #",
    "# .$   #",
    "#   @  #",
    "#      #",
    "########",
  ],
  // L3 — two boxes
  [
    "########",
    "#      #",
    "# .$@  #",
    "#   $  #",
    "#   .  #",
    "########",
  ],
  // L4 — one box, push down then around the wall
  [
    "########",
    "#  #   #",
    "# @#   #",
    "# $#   #",
    "#    . #",
    "########",
  ],
  // L5 — three boxes, tighter room
  [
    "#########",
    "#   #   #",
    "# $ . $ #",
    "# . @ . #",
    "#   $   #",
    "#       #",
    "#########",
  ],
  // === HARD SET (L6-L10) — added to expose cross-episode memory effect.
  // Optimal moves (BFS-verified): L6=20 L7=21 L8=22 L9=40 L10=76.
  // L9/L10 are cold-fail candidates: a no-memory run likely hits the step cap.
  // L6 — 3-box ring, 20 moves
  [
    "#########",
    "#.  .  .#",
    "#       #",
    "# $ $ $ #",
    "#       #",
    "#   @   #",
    "#########",
  ],
  // L7 — 3 boxes around a pillar, push order matters, 21 moves
  [
    "##########",
    "#  .  .   #",
    "# $ ## $  #",
    "#   ##    #",
    "#  $   .  #",
    "#   @     #",
    "##########",
  ],
  // L8 — 4-box symmetric room, 22 moves
  [
    "#########",
    "#. .   .#",
    "# $ $ $ #",
    "#   @   #",
    "# $     #",
    "#.      #",
    "#########",
  ],
  // L9 — 3 boxes, targets clustered in far corner, 40 moves (cold-fail zone)
  [
    "##########",
    "#       ..#",
    "#  $ $   .#",
    "#        ##",
    "#  $  @   #",
    "#         #",
    "##########",
  ],
  // L10 — 4 boxes, two-phase nook room, 76 moves (deep planning)
  [
    "##########",
    "# .  . #  #",
    "# $  $ #  #",
    "#      #  #",
    "## ###### #",
    "#  $  $   #",
    "#  .  . @ #",
    "##########",
  ],
];
if (typeof module !== "undefined") module.exports = LEVELS;
