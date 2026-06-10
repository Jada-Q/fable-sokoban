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
];
if (typeof module !== "undefined") module.exports = LEVELS;
