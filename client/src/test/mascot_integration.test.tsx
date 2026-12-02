import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MascotProvider } from '../context/MascotContext';
import { FloatingMascotWidget } from '../components/mascot/FloatingMascotWidget';

describe('Mascot Integration', () => {
  it('renders floating mascot widget inside layout with MascotProvider and responds to click', () => {
    render(
      <MascotProvider>
        <FloatingMascotWidget />
      </MascotProvider>,
    );

    expect(
      screen.getByRole('complementary', { name: /Interactive Mascot Companion/i }),
    ).toBeDefined();

    const mascotButton = screen.getByRole('button', { name: /Vexora Squirrel Mascot/i });
    expect(mascotButton.getAttribute('data-state')).toBe('idle');

    fireEvent.click(mascotButton);
    expect(mascotButton.getAttribute('data-state')).toBe('celebrate');
  });
});
