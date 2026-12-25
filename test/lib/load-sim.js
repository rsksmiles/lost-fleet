'use strict';
// Extract the DOM-free battle simulation (`Sim`) from the built single-file game and
// return the class. This is the same extraction spec.md section 12 documents, kept in
// one place so the capture script and the tests load the simulation identically.
const fs = require('fs');
const path = require('path');

const GAME = path.join(__dirname, '..', '..', 'the-lost-fleet.html');

function loadSim() {
  const html = fs.readFileSync(GAME, 'utf8');
  const code = html.split('<script id="simcode">')[1].split('</script>')[0];
  // eslint-disable-next-line no-new-func
  return new Function(code + '; return Sim;')();
}

module.exports = { loadSim, GAME };
