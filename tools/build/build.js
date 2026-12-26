// Joins a site's src/main.js and three.js into one small main.js.
//   node tools/build/build.js wedding/tara-kabir
const path = require('path'), site = path.resolve(__dirname, '../..', process.argv[2] || '.');
require('esbuild').build({ entryPoints: [path.join(site, 'src/main.js')], outfile: path.join(site, 'main.js'), bundle: true, minify: true, format: 'esm', target: 'es2021', nodePaths: [path.join(__dirname, 'node_modules')], legalComments: 'none', logLevel: 'info' }).catch(() => process.exit(1));
