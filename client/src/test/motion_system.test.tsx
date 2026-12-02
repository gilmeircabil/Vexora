import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import {
  EASE_SMOOTH,
  VIEWPORT_ONCE,
  fadeUpVariant,
  fadeInVariant,
  blurClearVariant,
  scaleInVariant,
  staggerContainerVariant,
  pageTransitionVariants,
  modalOverlayVariant,
  toastSlideVariant,
} from '../components/motion/motionConfig.js';
import {
  MotionRoot,
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
  HeroGlitchHeadline,
  AnimatedCounter,
  ScrollProgressBar,
  PageTransition,
  SkeletonShimmer,
  CyanSpinner,
} from '../components/motion/MotionPrimitives.js';

describe('VexoraMods Motion & Transition System Suite', () => {
  it('exports centralized motion variants with once-only viewport triggers', () => {
    expect(EASE_SMOOTH).toHaveLength(4);
    expect(VIEWPORT_ONCE.once).toBe(true);
    expect(fadeUpVariant.hidden).toBeDefined();
    expect(fadeUpVariant.visible).toBeDefined();
    expect(fadeInVariant.visible).toBeDefined();
    expect(blurClearVariant.hidden).toBeDefined();
    expect(scaleInVariant.hidden).toBeDefined();
    expect(staggerContainerVariant(0.06).visible).toBeDefined();
    expect(pageTransitionVariants.default.enter).toBeDefined();
    expect(pageTransitionVariants.cyanWipe.enter).toBeDefined();
    expect(pageTransitionVariants.glitchBrief.enter).toBeDefined();
    expect(modalOverlayVariant.visible).toBeDefined();
    expect(toastSlideVariant.hidden).toBeDefined();
  });

  it('renders HeroGlitchHeadline with staggered words and non-continuous RGB split shadows', () => {
    render(
      <MotionRoot>
        <HeroGlitchHeadline text="Everything You Need." />
      </MotionRoot>,
    );
    const heading = screen.getByRole('heading', { name: /Everything You Need\./i });
    expect(heading).toBeInTheDocument();
    expect(heading.className.split(/\s+/)).toContain('rgb-text-static');
    expect(heading.className.split(/\s+/)).not.toContain('rgb-text');
  });

  it('renders ScrollReveal, StaggerGrid, AnimatedCounter, ScrollProgressBar, and loading primitives', () => {
    const { container } = render(
      <MotionRoot>
        <ScrollProgressBar />
        <ScrollReveal variant="fadeUp">
          <p>Revealed Content</p>
        </ScrollReveal>
        <StaggerGrid>
          <StaggerItem>
            <span>Card Item</span>
          </StaggerItem>
        </StaggerGrid>
        <AnimatedCounter value={43} suffix="+" />
        <SkeletonShimmer className="h-4 w-24" />
        <CyanSpinner />
      </MotionRoot>,
    );

    expect(screen.getByTestId('scroll-progress-bar')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('Revealed Content')).toBeInTheDocument();
    expect(screen.getByText('Card Item')).toBeInTheDocument();
    expect(container.textContent).toContain('+');
    expect(container.querySelector('.skeleton-shimmer')).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('renders PageTransition stage for default, cyanWipe, and glitchBrief modes', async () => {
    const { rerender } = render(
      <MotionRoot>
        <PageTransition transitionKey="/tools" mode="default">
          <div>Tools Content</div>
        </PageTransition>
      </MotionRoot>,
    );
    expect(screen.getByTestId('page-transition-stage')).toHaveAttribute('data-route-key', '/tools');
    expect(screen.getByText('Tools Content')).toBeInTheDocument();

    rerender(
      <MotionRoot>
        <PageTransition transitionKey="/studio" mode="glitchBrief">
          <div>Studio Content</div>
        </PageTransition>
      </MotionRoot>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('page-transition-stage')).toHaveAttribute(
        'data-route-key',
        '/studio',
      );
    });
    expect(screen.getByText('Studio Content')).toBeInTheDocument();
  });
});
