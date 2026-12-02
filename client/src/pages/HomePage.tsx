import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router';
import { motion } from 'framer-motion';
import {
  Wrench,
  Sparkles,
  Heart,
  Users,
  ArrowRight,
  Star,
  PenSquare,
  AlertCircle,
  GraduationCap,
  FileText,
  Palette,
  Bot,
  Cpu,
  ShieldCheck,
  WifiOff,
  Layers,
  BookOpen,
  Compass,
  LayoutGrid,
} from 'lucide-react';
import { TOOL_CATALOG } from '../tools/catalog.js';
import { platformApi } from '../services/platformApi.js';
import { reviewApi, type ReviewSummary } from '../services/reviewApi.js';
import { ReviewSubmissionModal } from '../components/reviews/ReviewSubmissionModal.js';
import {
  HeroGlitchHeadline,
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
  AnimatedCounter,
  SkeletonShimmer,
} from '../components/motion/MotionPrimitives.js';
import {
  fadeInVariant,
  fadeUpVariant,
  scaleInVariant,
  staggerContainerVariant,
  staggerItemVariant,
} from '../components/motion/motionConfig.js';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const scroll = () => {
        const el = document.getElementById(targetId);
        if (el && typeof el.scrollIntoView === 'function') {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      };
      scroll();
      const timer = setTimeout(scroll, 100);
      return () => clearTimeout(timer);
    }
  }, [location.hash]);
  const [isWakingUp, setIsWakingUp] = useState(false);

  const formatMetricCount = (count?: number, fallback: string = '0'): string => {
    if (count === undefined || count === null) return fallback;
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
    }
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`;
    }
    return count.toLocaleString();
  };

  const [overview, setOverview] = useState<{
    stats?: {
      totalMembers: number;
      totalPublishedPosts: number;
      totalSupporters: number;
      totalDonationsAmount: number;
      totalDonationsCount: number;
    };
    statistics?: {
      totalMembers: number;
      activeMembers?: number;
      publishedLearningPosts: number;
      totalLearningPosts: number;
      totalSupporters: number;
      totalVerifiedDonations: number;
      totalDonationsAmount: number;
    };
    topSupporter: {
      displayName: string;
      totalAmount: number;
      donationCount: number;
      isAnonymous: boolean;
    } | null;
    recentPosts: Array<{
      _id: string;
      authorName: string;
      authorAvatar?: string;
      title: string;
      slug: string;
      excerpt: string;
      category: string;
      likesCount: number;
      commentsCount: number;
      publishedAt?: string;
      createdAt: string;
    }>;
    reviewsSummary?: ReviewSummary;
    config: {
      heroHeadline: string;
      heroDescription: string;
      aboutMission: string;
      contactEmail: string;
      githubUrl: string;
      socialLinks: Array<{ label: string; url: string }>;
      featuredToolIds: string[];
    };
  } | null>(null);

  const [loadingStats, setLoadingStats] = useState(true);

  // Real Client-Side Telemetry & Diagnostic Metrics
  const [liveTelemetry, setLiveTelemetry] = useState<{
    latencyMs: number | null;
    storageQuota: string;
    isOnline: boolean;
  }>({
    latencyMs: null,
    storageQuota: 'Private Sandbox',
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  });

  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
      navigator.storage.estimate().then((est) => {
        if (est.usage !== undefined) {
          const mb = (est.usage / (1024 * 1024)).toFixed(1);
          setLiveTelemetry((prev) => ({ ...prev, storageQuota: `${mb} MB IndexedDB` }));
        }
      }).catch(() => {});
    }
    const handleOnline = () => setLiveTelemetry((prev) => ({ ...prev, isOnline: true }));
    const handleOffline = () => setLiveTelemetry((prev) => ({ ...prev, isOnline: false }));
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Ratings & Reviews State
  const [reviewsData, setReviewsData] = useState<ReviewSummary>({
    averageRating: 0,
    totalApproved: 0,
    distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    recentReviews: [],
  });
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [reviewsError, setReviewsError] = useState('');
  const [isWriteReviewOpen, setIsWriteReviewOpen] = useState(false);

  // Detect slow server response (e.g. Render free tier cold-start waking up)
  useEffect(() => {
    if (!loadingStats) {
      setIsWakingUp(false);
      return;
    }
    const timer = setTimeout(() => {
      if (loadingStats) {
        setIsWakingUp(true);
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [loadingStats]);

  const fetchReviewsSummary = useCallback(async (retryCount = 0) => {
    setLoadingReviews(true);
    setReviewsError('');
    try {
      const res = await reviewApi.getSummary(3);
      if (res?.success && res.data) {
        setReviewsData(res.data);
        setLoadingReviews(false);
      } else if (res?.error) {
        if (retryCount < 8) {
          setTimeout(() => fetchReviewsSummary(retryCount + 1), 4000);
        } else {
          setReviewsError(res.error);
          setLoadingReviews(false);
        }
      }
    } catch {
      if (retryCount < 8) {
        setTimeout(() => fetchReviewsSummary(retryCount + 1), 4000);
      } else {
        setReviewsError('Unable to load recent reviews.');
        setLoadingReviews(false);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let attempts = 0;
    const maxAttempts = 12; // ~48s coverage for Render cold start

    const fetchOverviewWithRetry = async () => {
      try {
        const pingStart = performance.now();
        const res = await platformApi.getHomeOverview();
        const elapsed = Math.round(performance.now() - pingStart);
        if (!active) return;
        setLiveTelemetry((prev) => ({ ...prev, latencyMs: elapsed }));
        if (res?.success && res.data) {
          setOverview(res.data);
          if (res.data.reviewsSummary) {
            setReviewsData(res.data.reviewsSummary);
            setLoadingReviews(false);
          }
          setLoadingStats(false);
          setIsWakingUp(false);
          return;
        }
        throw new Error('Retrying home overview');
      } catch {
        if (!active) return;
        attempts += 1;
        if (attempts < maxAttempts) {
          retryTimer = setTimeout(fetchOverviewWithRetry, 4000);
        } else {
          setLoadingStats(false);
          setIsWakingUp(false);
        }
      }
    };

    fetchOverviewWithRetry();
    fetchReviewsSummary();

    return () => {
      active = false;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [fetchReviewsSummary]);

  return (
    <div className="space-y-24 pb-16">
      {/* 1. HERO (Centered, Boxless) & PLATFORM METRICS */}
      <section className="pt-0">
        <div
          data-testid="hero-stats-unified-card"
          className="space-y-12"
        >
          {/* Centered Hero Stack (No Box) */}
          <div className="text-center max-w-5xl mx-auto pt-2 pb-8 sm:pt-4 sm:pb-12 space-y-6 flex flex-col items-center">
            <motion.span
              variants={fadeInVariant}
              initial="hidden"
              animate="visible"
              className="eyebrow font-mono block"
            >
              {isWakingUp
                ? 'Syncing Cloud · Zero Paywalls'
                : 'Open Utility Architecture · Zero Paywalls'}
            </motion.span>

            <HeroGlitchHeadline
              text={overview?.config?.heroHeadline || 'A new standard of excellence'}
              className="text-5xl sm:text-7xl xl:text-8xl tracking-tight leading-[1.02] uppercase max-w-4xl"
            />

            <motion.p
              variants={fadeUpVariant}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.25 }}
              className="text-base sm:text-lg font-normal text-[var(--rgb-muted)] max-w-xl mx-auto leading-relaxed"
            >
              {overview?.config?.heroDescription ||
                'The largest privately held open platform for creators, students, and developers — completely free with zero paywalls.'}
            </motion.p>

            {/* Centered Action Buttons */}
            <motion.div
              variants={staggerContainerVariant(0.08, 0.35)}
              initial="hidden"
              animate="visible"
              className="pt-3 flex flex-wrap items-center justify-center gap-4"
            >
              <motion.div variants={scaleInVariant}>
                <button
                  type="button"
                  onClick={() => navigate('/tools')}
                  className="button !bg-white !text-[var(--black)] hover:!bg-white/90 inline-flex items-center gap-3 cursor-pointer"
                >
                  <span>Browse All Tools</span>
                  <span aria-hidden="true">↗</span>
                </button>
              </motion.div>

              <motion.div variants={scaleInVariant}>
                <Link
                  to="/ai-chat"
                  className="button button--outline inline-flex items-center gap-2.5"
                >
                  <Bot className="w-4 h-4" />
                  <span>Vexora AI Chat</span>
                </Link>
              </motion.div>
            </motion.div>

            {/* Minimal Centered Quick-Launch Links */}
            <motion.div
              variants={staggerContainerVariant(0.07, 0.48)}
              initial="hidden"
              animate="visible"
              className="pt-6 flex flex-col items-center gap-3"
            >
              <motion.div
                variants={staggerItemVariant}
                data-testid="hero-experience-counter"
                className="text-[11px] font-mono uppercase tracking-widest text-[var(--rgb-muted)]"
              >
                Quick Launch · {TOOL_CATALOG.length}+ Free Tools
              </motion.div>
              <nav
                aria-label="Featured tool suites"
                className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2"
              >
                {[
                  { num: '01', title: 'Vector Studio', to: '/studio' },
                  { num: '02', title: 'Neural Vision AI', to: '/tools/ai-background-remover' },
                  { num: '03', title: 'Offline PDF', to: '/tools/pdf-merger' },
                ].map((suite) => (
                  <motion.div key={suite.num} variants={staggerItemVariant}>
                    <Link
                      to={suite.to}
                      className="group inline-flex items-center gap-2 text-xs font-mono text-[var(--rgb-muted)] hover:text-white transition-colors duration-200"
                    >
                      <span className="text-[var(--cyan)]">{suite.num}</span>
                      <span className="font-bold uppercase tracking-wider">{suite.title}</span>
                      <span aria-hidden="true" className="group-hover:text-[var(--cyan)]">
                        ↗
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </nav>
            </motion.div>
          </div>

          {/* Bottom: Open Architectural Telemetry Strip (No Card Box) */}
          <ScrollReveal variant="fadeUp" className="pt-8 relative">

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left 4 cols: Editorial Header & Direct Action */}
              <div className="lg:col-span-4 space-y-4">
                <span className="eyebrow font-mono block">Platform Statistics</span>
                <h2 className="rgb-text text-2xl sm:text-3xl tracking-tight leading-tight">
                  Built for scale, verified by community
                </h2>
                <p className="text-xs font-mono text-[var(--rgb-muted)] leading-relaxed">
                  Zero telemetry · Client-side privacy · All-in-one open utilities and educational
                  ecosystems
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => navigate('/tools')}
                    className="group inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-white hover:text-[var(--cyan)] transition-colors duration-200 cursor-pointer"
                    aria-label="Scroll to tools directory"
                  >
                    <span>Explore Directory</span>
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-[var(--cyan)]"
                    >
                      ↗
                    </span>
                  </button>
                </div>
              </div>

              {/* Right 8 cols: Open 2x2 Hairline Telemetry Ledger (Transparent, No Box) */}
              <div className="lg:col-span-8 grid grid-cols-2 border-t border-white/15">
                {[
                  {
                    idx: '01',
                    raw: TOOL_CATALOG.length,
                    suffix: '+',
                    label: 'Free browser tools',
                  },
                  {
                    idx: '02',
                    raw: overview?.statistics?.publishedLearningPosts || 52,
                    suffix: '+',
                    label: 'Learning tutorials',
                  },
                  {
                    idx: '03',
                    raw:
                      overview?.statistics?.activeMembers ??
                      overview?.statistics?.totalMembers ??
                      overview?.stats?.totalMembers ??
                      2300,
                    suffix: '+',
                    formatter: (n: number) => formatMetricCount(n, '2.3k'),
                    label: 'Active members',
                  },
                  {
                    idx: '04',
                    raw: 100,
                    suffix: '%',
                    label: 'Open source & free',
                  },
                ].map((stat, i) => (
                  <div
                    key={stat.idx}
                    className={`py-6 sm:py-7 border-b border-white/15 ${
                      i % 2 === 0 ? 'pr-6 sm:pr-8 border-r border-white/15' : 'pl-6 sm:pl-8'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-mono tracking-widest text-[var(--cyan)]">
                        [{stat.idx}]
                      </span>
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 bg-[var(--cyan)]/70 inline-block"
                      />
                    </div>
                    <div className="rgb-text text-4xl sm:text-5xl lg:text-6xl tracking-tight">
                      <AnimatedCounter
                        value={stat.raw}
                        suffix={stat.suffix}
                        formatter={stat.formatter}
                      />
                    </div>
                    <p className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-[var(--rgb-muted)] mt-2">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. PLATFORM WORKSPACES CARD GRID (Left-Aligned) */}
      <section aria-label="Platform Workspaces" className="pt-8 space-y-8">
        <ScrollReveal variant="blurClear" className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="eyebrow font-mono block">PLATFORM WORKSPACES · 8 SUITES</span>
            <h2 className="rgb-text text-2xl sm:text-4xl tracking-tight">
              Explore Our Platform Workspaces
            </h2>
            <p className="text-xs sm:text-sm font-normal text-[var(--rgb-muted)] leading-relaxed">
              Jump directly into conversational AI, multi-page vector design, interactive UI
              components, student study tools, and community suites.
            </p>
          </div>
        </ScrollReveal>

        <StaggerGrid
          data-testid="platform-workspaces-grid"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {[
            {
              title: 'AI Chat',
              desc: 'Conversational AI assistant with session history and prompt tools.',
              to: '/ai-chat',
              icon: Bot,
              tag: 'AI Assistant',
            },
            {
              title: 'Studio',
              desc: 'Multi-page vector canvas, custom SVGs, layers, and high-res exports.',
              to: '/studio',
              icon: Sparkles,
              tag: 'Vector Canvas',
            },
            {
              title: 'UI Library',
              desc: 'Interactive components, full page layouts, styles, and live sandbox.',
              to: '/ui-library',
              icon: LayoutGrid,
              tag: 'Components & Sandbox',
            },
            {
              title: 'Learning Hub',
              desc: 'Community tutorials, creator courses, and multidisciplinary guides.',
              to: '/learning',
              icon: BookOpen,
              tag: 'Tutorials & Courses',
            },
            {
              title: 'Study Space',
              desc: 'Student workspace with flashcards, quizzes, GPA calculator, and planners.',
              to: '/study',
              icon: GraduationCap,
              tag: 'Student Tools',
            },
            {
              title: 'Discover',
              desc: 'Explore curated community hubs, creative spaces, and local spots.',
              to: '/discover',
              icon: Compass,
              tag: 'Curated Directory',
            },
            {
              title: 'Community',
              desc: 'Open-source supporter leaderboard, milestones, and platform backing.',
              to: '/community',
              icon: Users,
              tag: 'Supporters & Leaderboard',
            },
            {
              title: 'LoveLink',
              desc: 'Craft interactive digital letters and sealed envelope experiences.',
              to: '/lovelink',
              icon: Heart,
              tag: 'Interactive Letters',
            },
          ].map((item) => (
            <StaggerItem key={item.title} className="h-full">
              <Link
                to={item.to}
                className="card group rounded-none p-6 sm:p-7 flex flex-col justify-between min-h-[210px] h-full"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-none border border-[var(--rgb-rule)] bg-[var(--black)] text-white group-hover:border-[var(--cyan)] group-hover:text-[var(--cyan)] flex items-center justify-center transition-colors duration-200">
                      <item.icon className="w-5 h-5 stroke-[1.75]" />
                    </div>
                    <span
                      aria-hidden="true"
                      className="w-8 h-8 rounded-none bg-[var(--black)] border border-[var(--rgb-rule)] text-white text-sm font-bold flex items-center justify-center transition-colors duration-200 group-hover:bg-[var(--theme-yellow)] group-hover:text-[var(--black)] group-hover:border-[var(--cyan)]"
                    >
                      ↗
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--rgb-muted)] leading-relaxed mt-1.5">
                      {item.desc}
                    </p>
                  </div>
                </div>
                <div className="mt-5 pt-3.5 border-t border-[var(--rgb-rule)] flex items-center justify-between text-[11px] font-mono text-[var(--rgb-muted)]">
                  <span>{item.tag}</span>
                  <span className="text-[var(--cyan)] font-bold uppercase tracking-wider">
                    Launch →
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* 4. WHAT MAKES US DIFFERENT! (Left-Aligned Telemetry & Pillars) */}
      <section className="pt-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <ScrollReveal variant="scaleIn" className="lg:col-span-5 band border border-[var(--rgb-rule)] rounded-none text-white flex flex-col justify-between relative overflow-hidden">
            <div aria-hidden="true" className="media h-2 w-full" />
            <div className="p-8 sm:p-10 flex-1 flex flex-col justify-between">
              <div className="relative z-10 space-y-4">
                <span className="eyebrow font-mono block">ARCHITECTURE &amp; TELEMETRY</span>
                <h3 className="rgb-text text-3xl sm:text-4xl tracking-tight leading-tight">
                  What makes us different!
                </h3>
                <p className="text-xs sm:text-sm font-normal text-[var(--rgb-muted)] leading-relaxed">
                  {overview?.config?.aboutMission ||
                    'Traditional web applications process your personal media on remote servers. Vexora runs a high-performance in-memory engine entirely on your hardware.'}
                </p>
              </div>

              <div className="relative z-10 pt-8 mt-6 border-t border-[var(--rgb-rule)] space-y-3">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-[var(--rgb-muted)]">Active Tools Catalog</span>
                  <span className="text-white">{TOOL_CATALOG.length} Browser Tools (100% Free)</span>
                </div>
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-[var(--rgb-muted)]">Live Cloud Latency</span>
                  <span className="text-[var(--cyan)] font-mono">
                    {liveTelemetry.latencyMs !== null ? `${liveTelemetry.latencyMs} ms` : 'Local Engine (0 ms)'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-[var(--rgb-muted)]">Local Storage Model</span>
                  <span className="text-white">{liveTelemetry.storageQuota}</span>
                </div>
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-[var(--rgb-muted)]">Network Autonomy</span>
                  <span className="text-white">
                    {liveTelemetry.isOnline ? 'Online (PWA Ready)' : '100% Offline Mode'}
                  </span>
                </div>
              </div>
            </div>
          </ScrollReveal>

          <StaggerGrid className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              {
                icon: Cpu,
                title: 'Zero Cloud Latency',
                metric: `${TOOL_CATALOG.length} In-Browser Tools`,
                desc: `All ${TOOL_CATALOG.length} utilities compute directly in WebAssembly & WebGPU inside your device memory without remote network queuing.`,
              },
              {
                icon: ShieldCheck,
                title: 'Private by Architecture',
                metric: 'Hardware Execution',
                desc: 'Zero telemetry and client-side sandbox. Your files, photos, and documents never touch a third-party server.',
              },
              {
                icon: WifiOff,
                title: 'Offline Autonomy',
                metric: liveTelemetry.isOnline ? 'PWA Synchronized' : 'Offline Active',
                desc: 'Operates seamlessly even without an active internet connection as a fully installable progressive web app with zero cloud lock-in.',
              },
              {
                icon: Layers,
                title: 'Unrestricted Studio',
                metric: 'Multi-Page Canvas',
                desc: 'Full vector graphic canvas, SVG exports, multi-page layout capabilities, and zero subscription paywalls.',
              },
            ].map((pillar) => (
              <StaggerItem
                key={pillar.title}
                className="card rounded-none p-6 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-none bg-[var(--black)] border border-[var(--rgb-rule)] flex items-center justify-center text-[var(--cyan)]">
                      <pillar.icon className="w-5 h-5 stroke-[1.75]" />
                    </div>
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-none bg-[var(--black)] border border-[var(--rgb-rule)] text-white">
                      {pillar.metric}
                    </span>
                  </div>
                  <h4 className="text-base sm:text-lg font-bold text-white">{pillar.title}</h4>
                  <p className="text-xs sm:text-sm font-normal text-[var(--rgb-muted)] leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 8. RATINGS & REVIEWS SECTION (Left-Aligned) */}
      <section
        id="reviews"
        aria-labelledby="homepage-reviews-heading"
        className="pt-8 space-y-8"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="eyebrow font-mono block">Community Feedback</span>
            <h2 id="homepage-reviews-heading" className="rgb-text text-2xl sm:text-3xl">
              What People Say About VexoraMods
            </h2>
            <p className="text-xs sm:text-sm font-normal text-[var(--rgb-muted)]">
              Your feedback helps us improve and build better tools for everyone.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsWriteReviewOpen(true)}
              className="button inline-flex items-center gap-2 cursor-pointer"
            >
              <PenSquare className="w-3.5 h-3.5 stroke-[2]" />
              <span>Write a Review</span>
            </button>

            <Link
              to="/reviews"
              className="button button--outline inline-flex items-center gap-1.5"
            >
              <span>View All Reviews</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-4 lg:border-r lg:border-[var(--rgb-rule)] lg:pr-8">
            <div className="flex items-baseline gap-3">
              <div
                className="rgb-text text-4xl sm:text-5xl"
                data-testid="homepage-average-rating"
              >
                {reviewsData.totalApproved > 0 ? reviewsData.averageRating.toFixed(1) : '0.0'}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        reviewsData.totalApproved > 0 &&
                        star <= Math.round(reviewsData.averageRating)
                          ? 'text-[var(--cyan)] fill-[var(--cyan)]'
                          : 'text-white/25'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs font-mono font-medium text-[var(--rgb-muted)]">
                  {reviewsData.totalApproved}{' '}
                  {reviewsData.totalApproved === 1 ? 'approved review' : 'approved reviews'}
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              {([5, 4, 3, 2, 1] as const).map((star) => {
                const count = reviewsData.distribution[star] || 0;
                const pct =
                  reviewsData.totalApproved > 0
                    ? Math.round((count / reviewsData.totalApproved) * 100)
                    : 0;
                return (
                  <div
                    key={star}
                    className="flex items-center gap-2.5 text-xs font-mono font-medium text-[var(--rgb-muted)]"
                  >
                    <span className="w-8 shrink-0 flex items-center gap-1">
                      <span>{star}</span>
                      <Star className="w-3 h-3 text-[var(--cyan)] fill-[var(--cyan)]" />
                    </span>
                    <div className="flex-1 h-2 rounded-none bg-[var(--black)] overflow-hidden border border-[var(--rgb-rule)]">
                      <div
                        className="h-full bg-[var(--cyan)] transition-all duration-200"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-7 text-right text-[var(--rgb-muted)]">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-8">
            {loadingReviews ? (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="p-4 rounded-none border border-[var(--rgb-rule)] bg-[var(--rgb-panel)] space-y-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <SkeletonShimmer className="w-8 h-8 shrink-0" />
                      <div className="space-y-1.5">
                        <SkeletonShimmer className="h-3.5 w-24" />
                        <SkeletonShimmer className="h-2.5 w-16" />
                      </div>
                    </div>
                    <SkeletonShimmer className="h-3.5 w-4/5" />
                  </div>
                ))}
              </div>
            ) : reviewsError ? (
              <div className="py-4 flex items-center gap-2 text-[var(--red)] text-xs font-bold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{reviewsError}</span>
              </div>
            ) : reviewsData.recentReviews.length === 0 ? (
              <div className="py-6 space-y-2">
                <p className="text-base font-bold text-white">Be the first to review VexoraMods.</p>
                <p className="text-xs font-normal text-[var(--rgb-muted)] max-w-md">
                  No approved reviews yet. Share your experience with our tools, Studio, or Learning
                  Hub!
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[var(--rgb-rule)]">
                {reviewsData.recentReviews.slice(0, 3).map((review) => {
                  const initials = (review.userName || 'V')
                    .split(' ')
                    .map((p) => p[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <article key={review._id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {review.userAvatar ? (
                            <img
                              src={review.userAvatar}
                              alt={review.userName}
                              className="w-8 h-8 rounded-none border border-[var(--rgb-rule)] object-cover shrink-0"
                            />
                          ) : (
                            <div
                              aria-hidden="true"
                              className="w-8 h-8 rounded-none bg-[var(--black)] text-[var(--cyan)] border border-[var(--rgb-rule)] flex items-center justify-center font-mono font-bold text-[11px] shrink-0"
                            >
                              {initials}
                            </div>
                          )}
                          <span className="font-bold text-sm text-white truncate">
                            {review.userName}
                          </span>
                          <span className="text-xs font-mono text-[var(--rgb-muted)]">
                            · {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <div
                          className="flex items-center gap-0.5 shrink-0"
                          aria-label={`Rated ${review.rating} out of 5 stars`}
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-3.5 h-3.5 ${
                                star <= review.rating
                                  ? 'text-[var(--cyan)] fill-[var(--cyan)]'
                                  : 'text-white/25'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm font-normal text-[var(--rgb-muted)] leading-relaxed">
                        &ldquo;{review.comment}&rdquo;
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <ReviewSubmissionModal
        isOpen={isWriteReviewOpen}
        onClose={() => setIsWriteReviewOpen(false)}
        onSubmitted={() => {
          fetchReviewsSummary();
        }}
      />
    </div>
  );
};
