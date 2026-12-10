// src/lib/__tests__/env.test.ts
// Verifies the env schema accepts valid input, rejects invalid input,
// keeps .env.example in sync with the schema, and that no file outside
// src/lib/env.ts reads import.meta.env directly (mirrors the backend's
// process.env rule — see docs/CONFIG.md).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { parseEnv } from '../env';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const REPO_ROOT = join(__dirname, '..', '..', '..');
const SRC_ROOT = join(REPO_ROOT, 'src');

const ENV_ALLOWLIST = [join(SRC_ROOT, 'lib', 'env.ts'), join(SRC_ROOT, 'vite-env.d.ts')];

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const s = statSync(full);
    if (s.isDirectory()) walk(full, out);
    else if (/\.(ts|tsx)$/.test(entry)) out.push(full);
  }
  return out;
}

describe('env schema', () => {
  it('falls back to relative /api/v1 when VITE_API_URL is unset', () => {
    const result = parseEnv({});
    if (!result.success) throw result.error;
    expect(result.data.VITE_API_URL).toBe('/api/v1');
  });

  it('treats an empty VITE_API_URL as the default', () => {
    const result = parseEnv({ VITE_API_URL: '' });
    if (!result.success) throw result.error;
    expect(result.data.VITE_API_URL).toBe('/api/v1');
  });

  it('accepts a relative path', () => {
    const result = parseEnv({ VITE_API_URL: '/api/v2' });
    if (!result.success) throw result.error;
    expect(result.data.VITE_API_URL).toBe('/api/v2');
  });

  it('accepts an absolute https URL', () => {
    const result = parseEnv({ VITE_API_URL: 'https://api.agi.example.com/api/v1' });
    if (!result.success) throw result.error;
    expect(result.data.VITE_API_URL).toBe('https://api.agi.example.com/api/v1');
  });

  it('rejects API URLs containing credentials', () => {
    const result = parseEnv({ VITE_API_URL: 'https://user:password@api.agi.example.com/api/v1' });
    expect(result.success).toBe(false);
  });

  it('rejects protocol-relative API URLs', () => {
    const result = parseEnv({ VITE_API_URL: '//api.agi.example.com/api/v1' });
    expect(result.success).toBe(false);
  });

  it('rejects a bare hostname without scheme', () => {
    const result = parseEnv({ VITE_API_URL: 'api.agi.example.com' });
    expect(result.success).toBe(false);
  });

  it('defaults tenant to cura-groupe', () => {
    const result = parseEnv({});
    if (!result.success) throw result.error;
    expect(result.data.VITE_DEFAULT_TENANT_ID).toBe('cura-groupe');
  });

  it('accepts a configured tenant code', () => {
    const result = parseEnv({ VITE_DEFAULT_TENANT_ID: 'dev-tenant' });
    if (!result.success) throw result.error;
    expect(result.data.VITE_DEFAULT_TENANT_ID).toBe('dev-tenant');
  });

  it('rejects an empty tenant id', () => {
    const result = parseEnv({ VITE_DEFAULT_TENANT_ID: '' });
    expect(result.success).toBe(false);
  });
});

describe('.env.example parity', () => {
  it('lists every schema key in .env.example', () => {
    const example = readFileSync(join(REPO_ROOT, '.env.example'), 'utf8');
    const declared = new Set(
      example
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith('#'))
        .map((line) => line.split('=')[0]?.trim())
        .filter((k): k is string => Boolean(k))
    );

    const expected = [
      'VITE_API_URL',
      'VITE_APP_NAME',
      'VITE_APP_VERSION',
      'VITE_DEFAULT_TENANT_ID',
    ];

    for (const key of expected) {
      expect(declared.has(key)).toBe(true);
    }
  });
});

describe('import.meta.env usage', () => {
  it('is only read inside src/lib/env.ts', () => {
    const files = walk(SRC_ROOT);
    const offenders: string[] = [];

    for (const file of files) {
      if (ENV_ALLOWLIST.includes(file)) continue;
      if (file.includes('__tests__') || file.endsWith('.test.ts')) continue;

      const source = readFileSync(file, 'utf8');
      // Match `import.meta.env.<something>` — we allow bare `import.meta.env`
      // type declarations to pass (they're in vite-env.d.ts, allowlisted).
      if (/import\.meta\.env\.\w+/.test(source)) {
        offenders.push(relative(REPO_ROOT, file));
      }
    }

    expect(offenders).toEqual([]);
  });
});
