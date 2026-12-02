import React from 'react';
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router';
import { Header } from '../components/layout/Header.js';
import { Card } from '../components/common/Card.js';
import { Button } from '../components/common/Button.js';
import { BrandLogo } from '../components/common/BrandLogo.js';
import { AuthProvider } from '../context/AuthContext.js';
import { ToastProvider } from '../context/ToastContext.js';
import { LockedPageModal } from '../components/common/LockedPageModal.js';
import { AuthRequiredModal } from '../components/common/AuthRequiredModal.js';

describe('Chromatic Aberration / RGB Split Design System Suite', () => {
  it('defines centralized RGB Split CSS variables, classes, keyframes, and reduced-motion rules in index.css', () => {
    const cssPath = path.resolve(__dirname, '../index.css');
    const cssContent = fs.readFileSync(cssPath, 'utf-8');

    expect(cssContent).toMatch(/--red:\s*#FF0000/i);
    expect(cssContent).toMatch(/--green:\s*#00FF00/i);
    expect(cssContent).toMatch(/--blue:\s*#0000FF/i);
    expect(cssContent).toMatch(/--black:\s*#000000/i);
    expect(cssContent).toMatch(/--cyan:\s*#00FFFF/i);
    expect(cssContent).toMatch(/--magenta:\s*#FF00FF/i);
    expect(cssContent).toMatch(/--surface:\s*#0A0A0A/i);

    expect(cssContent).toMatch(/--theme-canvas:\s*var\(--surface\)/i);
    expect(cssContent).toMatch(/--bg-page:\s*var\(--surface\)/i);
    expect(cssContent).toMatch(/\.rgb-text\b/);
    expect(cssContent).toMatch(/\.media::after\b/);
    expect(cssContent).toMatch(/@keyframes\s+rgb-split\b/);
    expect(cssContent).toMatch(/@keyframes\s+scan\b/);
    expect(cssContent).toMatch(/@keyframes\s+flicker\b/);
    expect(cssContent).toMatch(/@keyframes\s+glitch\b/);
    expect(cssContent).toMatch(/outline:\s*2px solid var\(--cyan\)/i);
    expect(cssContent).toMatch(/prefers-reduced-motion:\s*reduce/i);

    const htmlPath = path.resolve(__dirname, '../../index.html');
    const htmlContent = fs.readFileSync(htmlPath, 'utf-8');
    expect(htmlContent).not.toContain('ffc93c');
    expect(htmlContent).toContain('%23FF0000');
    expect(htmlContent).toContain('%2300FFFF');
  });

  it('renders Card with dark RGB Split card class and sharp geometry', () => {
    const { container } = render(<Card>Signal Card</Card>);
    const cardEl = container.firstChild as HTMLElement;
    expect(cardEl.className).toContain('card');
    expect(cardEl.className).toContain('rounded-none');
    expect(cardEl.className).not.toContain('shadow-');
    expect(cardEl.className).not.toContain('rounded-2xl');
  });

  it('renders Header with dark surface background and sharp border', () => {
    const { container } = render(
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Header />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>,
    );

    const headerEl = container.querySelector('header');
    expect(headerEl).toBeInTheDocument();
    expect(headerEl?.className).toMatch(/bg-\[var\(--surface\)\]|bg-\[var\(--theme-canvas\)\]/);
    expect(headerEl?.className).toMatch(/border-white\/15|border-\[var\(--theme-gray-border\)\]/);
  });

  it('renders BrandLogo with rgb-text and Buttons with sharp RGB button geometry', () => {
    const { container: buttonContainer } = render(
      <Button variant="primary">RGB Primary</Button>,
    );
    const btn = buttonContainer.firstChild as HTMLElement;
    expect(btn.className).toContain('button');
    expect(btn.className).toContain('rounded-none');

    const { container: logoContainer } = render(<BrandLogo size="md" />);
    expect(logoContainer.querySelector('[data-testid="brand-mark"]')).not.toBeInTheDocument();

    const wordmark = logoContainer.querySelector('[data-testid="brand-wordmark"]');
    expect(wordmark).toBeInTheDocument();
    expect(wordmark?.className).toContain('rgb-text');
  });

  it('renders modals with centralized theme surface variables', () => {
    const { container: lockedContainer } = render(
      <BrowserRouter>
        <LockedPageModal title="Locked Feature" />
      </BrowserRouter>,
    );
    expect(lockedContainer.innerHTML).toMatch(/var\(--theme-surface\)|var\(--surface\)/);

    const { container: authContainer } = render(
      <BrowserRouter>
        <AuthRequiredModal pageTitle="Login Required" />
      </BrowserRouter>,
    );
    expect(authContainer.innerHTML).toMatch(/var\(--theme-surface\)|var\(--surface\)/);
  });
});
