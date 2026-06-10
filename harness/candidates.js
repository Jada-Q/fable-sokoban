// Candidate HARD levels — must be cold-fail or far-from-optimal to expose a
// memory effect. solver-candidates.js reports optimal move count for each.
// Symbols: # wall, space floor, @ player, $ box, . target, * box-on-target, + player-on-target
const CANDIDATES = [
  // H1 — 2 boxes, must sequence pushes (one blocks the other's lane)
  [
    "#########",
    "#  . .  #",
    "# ##### #",
    "# $   $ #",
    "#   @   #",
    "#########",
  ],
  // H2 — 3 boxes around a central pillar, ordering matters
  [
    "##########",
    "#  .  .   #",
    "# $ ## $  #",
    "#   ##    #",
    "#  $   .  #",
    "#   @     #",
    "##########",
  ],
  // H3 — corridor maze, single box pushed the long way around
  [
    "#########",
    "#@      #",
    "# ##### #",
    "# #   # #",
    "# # $ # #",
    "# # . # #",
    "# #   # #",
    "#       #",
    "#########",
  ],
  // H4 — 4 boxes, two-phase room (push out of nook, then to goals)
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
  // H5 — classic interlock: boxes must be parked in order or deadlock
  [
    "########",
    "#  .   #",
    "# $$ . #",
    "# $  . #",
    "#  @ . #",
    "#      #",
    "########",
  ],
  // H6 — long spiral, one box far from goal
  [
    "##########",
    "#        #",
    "# ###### #",
    "# #    # #",
    "# # ## # #",
    "# # $@ # #",
    "# # ## # #",
    "# #  . # #",
    "# ###### #",
    "#        #",
    "##########",
  ],
];
if (typeof module !== "undefined") module.exports = CANDIDATES;
