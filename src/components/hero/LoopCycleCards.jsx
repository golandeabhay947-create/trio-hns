import React, { useEffect, useMemo, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion } from 'framer-motion';

export const defaultLoopCycleConfig = Object.freeze({
  animationType: 'slideUp',
  initialDelay: 200,
  enterDuration: 700,
  holdDuration: 2000,
  exitDuration: 600,
  cardDelay: 50,
  playbackSpeed: 1,
  loop: true,
  shuffle: false,
  pauseOnHover: true,
  borderRadius: 24,
  enterEasing: [0.16, 1, 0.3, 1],
  exitEasing: [0.7, 0, 0.84, 0],
});

const getMotionStates = (animationType) => {
  if (animationType === 'slideDown') {
    return { enterY: '-100%', exitY: '100%' };
  }

  if (animationType === 'slideLeft') {
    return { enterX: '100%', exitX: '-100%' };
  }

  return { enterY: '100%', exitY: '-100%' };
};

export default function LoopCycleCards({
  images,
  config = defaultLoopCycleConfig,
  className = '',
  ariaLabel = 'TRIO HIMS healthcare workflow highlights',
}) {
  const shouldReduceMotion = useReducedMotion();
  const viewportRef = useRef(null);
  const activeAnimationsRef = useRef([]);
  const pausedRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isDocumentVisible, setIsDocumentVisible] = useState(true);
  const y = useMotionValue('100%');
  const x = useMotionValue('0%');
  const scale = useMotionValue(0.92);
  const opacity = useMotionValue(0);

  const safeImages = useMemo(() => images.filter((image) => image?.src), [images]);
  const isPaused = Boolean(
    shouldReduceMotion
    || isManuallyPaused
    || (!isInView)
    || (!isDocumentVisible)
    || (config.pauseOnHover && isHovered),
  );

  useEffect(() => {
    setActiveIndex((current) => (current < safeImages.length ? current : 0));
  }, [safeImages.length]);

  useEffect(() => {
    pausedRef.current = isPaused;
    activeAnimationsRef.current.forEach((controls) => {
      if (isPaused) controls?.pause?.();
      else controls?.play?.();
    });
  }, [isPaused]);

  useEffect(() => {
    const handleVisibility = () => setIsDocumentVisible(!document.hidden);
    handleVisibility();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || !('IntersectionObserver' in window)) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.2 },
    );
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!safeImages.length) return undefined;

    const preloadLinks = safeImages.map((image, index) => {
      const selector = `link[rel="preload"][as="image"][href="${image.src}"]`;
      if (document.head.querySelector(selector)) return null;
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = image.src;
      link.fetchPriority = index === 0 ? 'high' : 'low';
      document.head.appendChild(link);
      return link;
    });

    safeImages.slice(1).forEach((image) => {
      const preloadedImage = new Image();
      preloadedImage.src = image.src;
    });

    return () => preloadLinks.forEach((link) => link?.remove());
  }, [safeImages]);

  useEffect(() => {
    if (shouldReduceMotion || safeImages.length < 2) {
      y.set('0%');
      x.set('0%');
      scale.set(1);
      opacity.set(1);
      return undefined;
    }

    const states = getMotionStates(config.animationType);
    const speed = Math.max(config.playbackSpeed || 1, 0.1);
    let isActive = true;
    let frameId = 0;

    const waitWhileActive = (duration) => new Promise((resolve) => {
      let remaining = duration / speed;
      let previousTime = performance.now();

      const tick = (currentTime) => {
        if (!isActive) {
          resolve(false);
          return;
        }

        if (!pausedRef.current) remaining -= currentTime - previousTime;
        previousTime = currentTime;

        if (remaining <= 0) {
          resolve(true);
          return;
        }

        frameId = window.requestAnimationFrame(tick);
      };

      frameId = window.requestAnimationFrame(tick);
    });

    const runAnimation = (phase) => new Promise((resolve) => {
      const duration = phase === 'enter' ? config.enterDuration : config.exitDuration;
      const easing = phase === 'enter' ? config.enterEasing : config.exitEasing;
      const targetY = phase === 'enter' ? (states.enterY ? '0%' : y.get()) : (states.exitY || y.get());
      const targetX = phase === 'enter' ? (states.enterX ? '0%' : x.get()) : (states.exitX || x.get());
      const targetScale = phase === 'enter' ? 1 : 0.92;
      const targetOpacity = phase === 'enter' ? 1 : 0;
      const transition = { duration: (duration / speed) / 1000, ease: easing };
      const controls = [
        animate(y, targetY, transition),
        animate(x, targetX, transition),
        animate(scale, targetScale, transition),
        animate(opacity, targetOpacity, transition),
      ];

      activeAnimationsRef.current = controls;
      if (pausedRef.current) controls.forEach((control) => control?.pause?.());

      Promise.all(controls.map((control) => control.then?.() || Promise.resolve())).then(() => {
        if (activeAnimationsRef.current === controls) activeAnimationsRef.current = [];
        resolve(isActive);
      });
    });

    const start = async () => {
      if (!(await waitWhileActive(config.initialDelay))) return;

      while (isActive) {
        y.set(states.enterY || '0%');
        x.set(states.enterX || '0%');
        scale.set(0.92);
        opacity.set(0);

        if (!(await runAnimation('enter'))) return;
        if (!(await waitWhileActive(config.holdDuration))) return;
        if (!(await runAnimation('exit'))) return;

        if (!config.loop) return;
        setActiveIndex((current) => {
          if (!config.shuffle || safeImages.length < 3) return (current + 1) % safeImages.length;
          let next = current;
          while (next === current) next = Math.floor(Math.random() * safeImages.length);
          return next;
        });
        if (!(await waitWhileActive(config.cardDelay))) return;
      }
    };

    start();

    return () => {
      isActive = false;
      window.cancelAnimationFrame(frameId);
      activeAnimationsRef.current.forEach((control) => control?.stop?.());
      activeAnimationsRef.current = [];
    };
  }, [config, opacity, safeImages.length, scale, shouldReduceMotion, x, y]);

  if (!safeImages.length) return null;

  const activeImage = safeImages[activeIndex % safeImages.length];

  return (
    <section
      ref={viewportRef}
      className={`loop-cycle-cards ${className}`.trim()}
      aria-label={ariaLabel}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsHovered(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsHovered(false);
      }}
    >
      <div
        className="loop-cycle-cards-viewport"
        style={{ '--loop-card-radius': `${config.borderRadius}px` }}
      >
        <motion.img
          key={activeImage.src}
          src={activeImage.src}
          alt={activeImage.alt}
          className="loop-cycle-cards-image"
          style={{ x, y, scale, opacity }}
          draggable="false"
          loading={activeIndex === 0 ? 'eager' : 'lazy'}
          decoding="async"
        />
      </div>

      <button
        type="button"
        className="loop-cycle-cards-toggle"
        onClick={() => setIsManuallyPaused((paused) => !paused)}
        aria-pressed={isManuallyPaused}
        aria-label={isManuallyPaused ? 'Play healthcare workflow highlights' : 'Pause healthcare workflow highlights'}
      >
        <i className={`bi bi-${isManuallyPaused ? 'play-fill' : 'pause-fill'}`} aria-hidden="true" />
        <span className="visually-hidden">{isManuallyPaused ? 'Play animation' : 'Pause animation'}</span>
      </button>
    </section>
  );
}
