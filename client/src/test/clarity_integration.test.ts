import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('Microsoft Clarity Integration', () => {
  const rootDir = path.resolve(__dirname, '../../..');
  const indexHtmlPath = path.join(rootDir, 'client/index.html');
  const viteConfigPath = path.join(rootDir, 'client/vite.config.ts');
  const vercelJsonPath = path.join(rootDir, 'vercel.json');
  const envExamplePath = path.join(rootDir, '.env.example');

  it('includes VITE_CLARITY_PROJECT_ID in .env.example', () => {
    const envExample = fs.readFileSync(envExamplePath, 'utf8');
    expect(envExample).toContain('VITE_CLARITY_PROJECT_ID');
  });

  it('configures CSP for Clarity in client/index.html, client/vite.config.ts, and vercel.json', () => {
    const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
    const viteConfig = fs.readFileSync(viteConfigPath, 'utf8');
    const vercelJson = fs.readFileSync(vercelJsonPath, 'utf8');

    for (const content of [indexHtml, viteConfig, vercelJson]) {
      expect(content).toContain('https://www.clarity.ms');
      expect(content).toContain('https://*.clarity.ms');
      expect(content).toContain('https://c.bing.com');
    }
  });

  it('contains the Clarity tracking script snippet in client/index.html', () => {
    const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
    expect(indexHtml).toContain('https://www.clarity.ms/tag/');
    expect(indexHtml).toContain('%VITE_CLARITY_PROJECT_ID%');
  });

  describe('Snippet execution logic', () => {
    beforeEach(() => {
      document.head.innerHTML = '';
      delete (window as unknown as { clarity?: unknown }).clarity;
    });

    const runSnippet = (projectId: string) => {
      (function (c: any, l: Document, a: string, r: string, i: string) {
        if (!i || i === '%VITE_CLARITY_PROJECT_ID%') return;
        c[a] =
          c[a] ||
          function () {
            (c[a].q = c[a].q || []).push(arguments);
          };
        const t = l.createElement(r) as HTMLScriptElement;
        t.async = true;
        t.src = 'https://www.clarity.ms/tag/' + i;
        const y = l.getElementsByTagName(r)[0] || l.head.appendChild(l.createElement('script'));
        y.parentNode?.insertBefore(t, y);
      })(window, document, 'clarity', 'script', projectId);
    };

    it('does not load script when projectId is empty or placeholder', () => {
      runSnippet('');
      expect(document.querySelector('script[src*="clarity.ms"]')).toBeNull();

      runSnippet('%VITE_CLARITY_PROJECT_ID%');
      expect(document.querySelector('script[src*="clarity.ms"]')).toBeNull();
    });

    it('initializes window.clarity and loads script when valid projectId is provided', () => {
      runSnippet('test_project_id');
      const script = document.querySelector('script[src="https://www.clarity.ms/tag/test_project_id"]');
      expect(script).not.toBeNull();
      expect(typeof (window as unknown as { clarity: Function }).clarity).toBe('function');
    });
  });
});
