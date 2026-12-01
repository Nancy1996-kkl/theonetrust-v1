import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * Regression (1 Dec 2026): the deployed Vercel function failed on every request
 * (FUNCTION_INVOCATION_FAILED) because the ESM bundle inlined a CommonJS package
 * (@vercel/functions → @vercel/oidc) that calls `require('node:fs/promises')`, which an ESM
 * bundle cannot do. Build the real bundle and load it in a fresh Node process.
 */
const apiDir = join(dirname(fileURLToPath(import.meta.url)), '..');

function buildArgs(outfile: string): string[] {
  const pkg = JSON.parse(readFileSync(join(apiDir, 'package.json'), 'utf8')) as {
    scripts: Record<string, string>;
  };
  const script = pkg.scripts['build:serverless'];
  if (!script) throw new Error('build:serverless script missing');
  const [, ...args] = script.split(/\s+/);
  return args.map((arg) => (arg.startsWith('--outfile=') ? `--outfile=${outfile}` : arg));
}

describe('serverless bundle (Vercel)', () => {
  it('loads in Node and answers instead of crashing on import', () => {
    // Inside the api folder: ESM resolves the external packages from the bundle's own location.
    const dir = mkdtempSync(join(apiDir, '.bundle-test-'));
    const outfile = join(dir, 'serverless.mjs');
    try {
      execFileSync(join(apiDir, 'node_modules/.bin/esbuild'), buildArgs(outfile), {
        cwd: apiDir,
        stdio: 'pipe',
      });
      const probe = `
        const m = await import(${JSON.stringify(outfile)});
        if (typeof m.default !== 'function') throw new Error('no default handler');
        console.log('LOADED');
      `;
      const result = spawnSync(process.execPath, ['--input-type=module', '-e', probe], {
        cwd: apiDir,
        env: { PATH: process.env.PATH ?? '' },
        encoding: 'utf8',
      });
      expect(result.stderr).not.toMatch(/Dynamic require/);
      expect(result.status).toBe(0);
      expect(result.stdout).toContain('LOADED');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 60_000);
});
