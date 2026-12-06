// Compiles and runs every DSA C program with a real compiler, then records the
// evidence the app is allowed to show. Nothing is labelled "compiled" without it.
//
//   node scripts/dsa-verify.cjs [--bless] [prefix]
//
// --bless writes a missing or changed <id>.out from the real run; review it in the diff.
// Uses gcc directly on Linux and through WSL on Windows.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');
const sourceDir = path.join(root, 'dsa', 'c');
const verifiedDir = path.join(root, 'dsa', 'verified');
const FLAGS = '-std=c11 -Wall -Wextra -Wpedantic -Wshadow -Wstrict-prototypes -Werror -O1 -g -fno-omit-frame-pointer -fsanitize=address,undefined -fno-sanitize-recover=all';
const FAULT_RUNS = 6;

function posixPath(windowsPath) {
  const resolved = path.resolve(windowsPath).replace(/\\/g, '/');
  return process.platform === 'win32' ? resolved.replace(/^([A-Za-z]):/, (_, drive) => `/mnt/${drive.toLowerCase()}`) : resolved;
}

function bash(script) {
  const command = process.platform === 'win32' ? ['wsl.exe', ['-e', 'bash', '-c', script]] : ['bash', ['-c', script]];
  const run = spawnSync(command[0], command[1], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, timeout: 120000 });
  if (run.error) throw run.error;
  return { status: run.status, stdout: run.stdout, stderr: run.stderr };
}

function verifyProgram(id, bless) {
  const source = path.join(sourceDir, `${id}.c`);
  const code = fs.readFileSync(source, 'utf8');
  if (code.includes('\r')) return { id, error: 'source must use LF line endings' };
  const outFile = path.join(sourceDir, `${id}.out`);
  const inFile = path.join(sourceDir, `${id}.in`);
  const stdin = fs.existsSync(inFile) ? `< '${posixPath(inFile)}'` : '< /dev/null';
  const tmp = `/tmp/cf-dsa-${process.pid}-${id}`;
  const src = posixPath(source);
  const header = posixPath(path.join(root, 'dsa', 'failmalloc.h'));

  const build = bash(`gcc ${FLAGS} '${src}' -o '${tmp}' -lm 2>&1`);
  if (build.status !== 0) return { id, error: `compile failed:\n${build.stdout}` };

  const run = bash(`ASAN_OPTIONS=detect_leaks=1:halt_on_error=1 UBSAN_OPTIONS=print_stacktrace=1 timeout 10 '${tmp}' ${stdin}; echo "__EXIT=$?"`);
  const exit = /__EXIT=(\d+)\s*$/.exec(run.stdout);
  const stdout = run.stdout.replace(/__EXIT=\d+\s*$/, '');
  if (!exit || exit[1] !== '0') return { id, error: `exit ${exit && exit[1]}:\n${stdout}\n${run.stderr}` };
  if (/AddressSanitizer|LeakSanitizer|runtime error/.test(run.stderr)) return { id, error: `sanitizer report:\n${run.stderr}` };

  if (!fs.existsSync(outFile) || fs.readFileSync(outFile, 'utf8') !== stdout) {
    if (!bless) return { id, error: `output differs from ${id}.out (rerun with --bless after reviewing):\n${stdout}` };
    fs.writeFileSync(outFile, stdout);
  }

  // Allocation failure: the program must exit cleanly with no sanitizer report.
  let faultRuns = 0;
  if (/\b(malloc|calloc|realloc)\s*\(/.test(code)) {
    const fault = bash(`gcc -std=c11 -O1 -g -fsanitize=address,undefined -fno-sanitize-recover=all -include '${header}' '${src}' -o '${tmp}-f' -lm 2>&1`);
    if (fault.status !== 0) return { id, error: `fault build failed:\n${fault.stdout}` };
    for (let at = 0; at < FAULT_RUNS; at += 1) {
      const failed = bash(`CF_FAIL_AT=${at} ASAN_OPTIONS=detect_leaks=0 timeout 10 '${tmp}-f' ${stdin} >/dev/null; echo "__EXIT=$?"`);
      const status = /__EXIT=(\d+)/.exec(failed.stdout);
      if (!status || !['0', '1'].includes(status[1]) || /Sanitizer|runtime error/.test(failed.stderr)) {
        return { id, error: `allocation failure #${at} crashed (exit ${status && status[1]}):\n${failed.stderr}` };
      }
      faultRuns += 1;
    }
  }
  bash(`rm -f '${tmp}' '${tmp}-f'`);

  const version = bash('gcc --version | head -1').stdout.trim();
  fs.mkdirSync(verifiedDir, { recursive: true });
  fs.writeFileSync(path.join(verifiedDir, `${id}.json`), `${JSON.stringify({
    sha256: crypto.createHash('sha256').update(code).digest('hex'),
    outputSha256: crypto.createHash('sha256').update(stdout).digest('hex'),
    compiler: version,
    flags: FLAGS,
    leakCheck: true,
    faultRuns
  }, null, 2)}\n`);
  return { id, faultRuns };
}

const args = process.argv.slice(2);
const bless = args.includes('--bless');
const prefix = args.find((arg) => !arg.startsWith('--')) || '';
const ids = fs.readdirSync(sourceDir).filter((f) => f.endsWith('.c') && f.startsWith(prefix)).map((f) => f.slice(0, -2)).sort();
if (!ids.length) { console.error(`No programs match "${prefix}"`); process.exit(1); }

let failed = 0;
ids.forEach((id) => {
  const result = verifyProgram(id, bless);
  if (result.error) { failed += 1; console.error(`FAIL ${id}: ${result.error}`); }
  else console.log(`ok   ${id} (fault runs: ${result.faultRuns})`);
});
console.log(`${ids.length - failed} of ${ids.length} programs verified`);
process.exit(failed ? 1 : 0);
