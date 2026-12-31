// Use the same classic script as the browser and the offline Android app.
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const source = readFileSync(__dirname + '/../../public/hops-und-pieps/rules.js', 'utf8');
module.exports = runInNewContext(source + '\n;({ makePuzzle, KEY })');
