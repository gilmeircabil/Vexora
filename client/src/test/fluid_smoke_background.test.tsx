import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import {
  FluidSmokeBackground,
  DEFAULT_SMOKE_CONFIG,
  hexToRgb01,
} from '../components/common/FluidSmokeBackground.js';
import { AppLayout } from '../components/layout/AppLayout.js';
import { AuthProvider } from '../context/AuthContext.js';
import { MaintenanceProvider } from '../context/MaintenanceContext.js';
import { ToastProvider } from '../context/ToastContext.js';

describe('FluidSmokeBackground Component', () => {
  it('renders an accessible, non-interactive WebGL canvas container gracefully without WebGL', () => {
    render(<FluidSmokeBackground />);
    const container = screen.getByTestId('fluid-smoke-background');
    expect(container).toBeInTheDocument();
    expect(container.getAttribute('aria-hidden')).toBe('true');
    expect(container.className).toContain('pointer-events-none');
    expect(container.querySelector('canvas')).toBeInTheDocument();
  });

  it('provides RGB Split-tuned defaults and converts hex colors to normalized RGB', () => {
    expect(DEFAULT_SMOKE_CONFIG.colors.length).toBeGreaterThanOrEqual(2);
    expect(DEFAULT_SMOKE_CONFIG.bg).toBe('#0A0A0A');
    expect(DEFAULT_SMOKE_CONFIG.speed).toBeGreaterThanOrEqual(0.05);
    expect(DEFAULT_SMOKE_CONFIG.speed).toBeLessThanOrEqual(2);
    expect(DEFAULT_SMOKE_CONFIG.mouse).toBeGreaterThanOrEqual(0);
    expect(DEFAULT_SMOKE_CONFIG.mouse).toBeLessThanOrEqual(1);

    expect(hexToRgb01('#FF0000')).toEqual([1, 0, 0]);
    expect(hexToRgb01('#00FFFF')).toEqual([0, 1, 1]);
  });

  it('is mounted in AppLayout as the ambient background', () => {
    render(
      <ToastProvider>
        <AuthProvider>
          <MaintenanceProvider>
            <MemoryRouter initialEntries={['/']}>
              <AppLayout />
            </MemoryRouter>
          </MaintenanceProvider>
        </AuthProvider>
      </ToastProvider>,
    );

    expect(screen.getByTestId('fluid-smoke-background')).toBeInTheDocument();
  });
});
