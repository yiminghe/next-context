import shell from 'shelljs';
import fs from 'fs-extra';
import path from 'path';

const nyc_output = path.join(__dirname, '../.nyc_output');
const coverage = path.join(__dirname, '../coverage');
fs.ensureDir(nyc_output);

let { code } = shell.exec('pnpm run jest');

const coverageFinal = path.join(coverage, 'coverage-final.json');
if (!code && fs.existsSync(coverageFinal)) {
  fs.moveSync(coverageFinal, path.join(nyc_output, 'jest.json'));
}

const cmd = ['cypress run --e2e'];
if (process.env.CYPRESS_RECORD_KEY) {
  cmd.push('--record --key', process.env.CYPRESS_RECORD_KEY);
}
code = code || shell.exec(cmd.join(' ')).code;

const cypressReport = path.join(coverage, 'cypress-report');
if (!code && fs.existsSync(cypressReport)) {
  const testReport = path.join(coverage, 'test-report2');
  fs.moveSync(cypressReport, testReport);
  fs.ensureDir(cypressReport);

  code = shell.exec(
    'pnpx mochawesome-merge "coverage/test-report2/*.json" > coverage/cypress-report/index.json',
  ).code;
  code =
    code ||
    shell.exec(
      'pnpx --package mochawesome-merge marge coverage/cypress-report/index.json -o coverage/cypress-report',
    ).code;

  fs.removeSync(testReport);
  fs.removeSync(path.join(cypressReport, 'mochawesome.json'));
}

shell.exit(code);
