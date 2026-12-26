'use strict';
// Join the source slices in src/ back into the single-file game, the-lost-fleet.html.
// The slices are contiguous pieces of the original file, so this concatenation
// reproduces it byte-for-byte. Run:  node build.js
//
// (data/map.js is referenced by a <script src> inside shell-mid-2.html and is not
// inlined, exactly as in the shipped game.)
const fs = require('fs');
const path = require('path');

const ORDER = [
  'src/shell-head.html',   // <head>, CSS, <body> markup, and the <script id="simcode"> tag
  'src/config.js',         // tunable flight/combat constants
  'src/sim.js',            // the battle simulation (det maths + Sim class), DOM-free
  'src/shell-mid-1.html',  // </script> ... <script> between the sim and interface blocks
  'src/interface.js',      // input, orders, forecasts, replays, camera, drawing, main loop
  'src/shell-mid-2.html',  // star-map panel markup + <script src="data/map.js"> + <script>
  'src/campaign.js',       // campaign state and star-map view
  'src/shell-tail.html',   // </script> </body> </html>
];

function build() {
  const out = ORDER.map(rel => fs.readFileSync(path.join(__dirname, rel), 'utf8')).join('');
  fs.writeFileSync(path.join(__dirname, 'the-lost-fleet.html'), out);
  return out.length;
}

const bytes = build();
console.log('Built the-lost-fleet.html from ' + ORDER.length + ' sources (' + bytes + ' bytes).');
