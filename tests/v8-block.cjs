// Execute a V8 source excerpt with the same ownership coordinator as the full mod.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const ownership = readFileSync(join(__dirname, '../shared/build-ownership.js'), 'utf8');
const boot = `${ownership}
const ID = 'ho_tro_tan_thu_tm_v8';
const BUILD_OWNER = vkBuildOwnership(ID);
`;

function runV8Block(source, fixture) {
  return runInNewContext(boot + source, fixture);
}

module.exports = { runV8Block };
