import shell from 'shelljs';
import fs from 'fs-extra';
import path from 'path';

const dist = path.join(__dirname, '../dist');
fs.removeSync(dist);

let code = shell.exec('tsc -p tsconfig-build.json').code;
code = code || shell.exec('tsc -p tsconfig-build-cjs.json').code;
code = code || shell.exec('tsx scripts/build.ts').code;

shell.exit(code);
