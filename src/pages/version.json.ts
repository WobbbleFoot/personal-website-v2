// The commit this build was made from, for `npm run check:live` (DL-17).
import { execFileSync } from 'node:child_process';
import type { APIRoute } from 'astro';

function commit(): string {
  // GitHub Actions sets GITHUB_SHA; a local build asks git.
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA;
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
}

export const GET: APIRoute = () => Response.json({ sha: commit() });
