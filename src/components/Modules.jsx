import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { modulesData } from '../data/modulesData';

// Keep filter motion centralized so timing can be adjusted without changing layout or content.
const FILTER_DURATION = 500;
const FILTER_STAGGER_TAIL = 180;
const FILTER_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

function getFilteredModules(category, searchQuery) {
  const query = searchQuery.trim().toLowerCase();

  return modulesData.filter((module) => {
    const matchCategory = category === 'All' || module.category === category;
    const matchSearch = !query || [
      module.title,
      module.shortTitle,
      module.description,
      module.category,
    ].some((value) => value.toLowerCase().includes(query));

    return matchCategory && matchSearch;
  });
}

function ModuleTile({ module, onClick, cardRef, isEntering = false, isExiting = false, exitStyle }) {
  const CardElement = isExiting ? 'div' : 'button';
  const cardClassName = [
    'google-module-tile',
    module.id === 19 ? 'tile-highlight-abha' : '',
  ].filter(Boolean).join(' ');

  const tileContent = (
    <>
      <div className="google-tile-visual">
        {module.cardImage || module.iconImage ? (
          <img
            src={module.cardImage || module.iconImage}
            alt={isExiting ? '' : `${module.shortTitle} module`}
            className="google-tile-module-img"
            width="1280"
            height="720"
            loading={module.id <= 3 ? 'eager' : 'lazy'}
            decoding="async"
            fetchpriority={module.id === 1 ? 'high' : 'auto'}
          />
        ) : (
          <div className="google-tile-icon-circle">
            <i className={`bx ${module.icon}`} aria-hidden="true"></i>
          </div>
        )}
        <div className="google-tile-index" aria-hidden="true">
          <span className="tile-idx-num">{String(module.id).padStart(2, '0')}</span>
          <i className="bi bi-arrow-up-right tile-idx-arrow" aria-hidden="true"></i>
        </div>
      </div>

      <div className="google-tile-content">
        <div className="d-flex align-items-center justify-content-between mb-1">
          <span className="module-grid-cat-pill">{module.category}</span>
          {module.badge && <span className="badge-abha-new">{module.badge}</span>}
        </div>
        <h3 className="google-tile-title">{module.shortTitle}</h3>
        <p className="google-tile-subtitle">{module.description}</p>
        <div className="module-tile-action-link">
          <span>{module.id === 19 ? 'Explore ABHA Suite' : 'Quick Preview'}</span>
          <i className="bi bi-arrow-right ms-1" aria-hidden="true"></i>
        </div>
      </div>
    </>
  );

  return (
    <article
      ref={cardRef}
      className={`google-module-tile-wrap${isEntering ? ' is-entering' : ''}${isExiting ? ' google-module-tile-wrap--exiting' : ''}`}
      style={exitStyle}
      aria-hidden={isExiting || undefined}
    >
      <CardElement
        {...(!isExiting ? {
          type: 'button',
          onClick: () => onClick(module),
          'aria-haspopup': module.id === 19 ? 'false' : 'dialog',
          'aria-label': `${module.id === 19 ? 'Explore' : 'Preview'} ${module.shortTitle}`,
        } : {})}
        className={cardClassName}
        tabIndex={isExiting ? -1 : undefined}
      >
        {tileContent}
      </CardElement>
    </article>
  );
}

export default function Modules({ onOpenModal }) {
  const [selectedModule, setSelectedModule] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [displayedModules, setDisplayedModules] = useState(modulesData);
  const [enteringModuleIds, setEnteringModuleIds] = useState(new Set());
  const [exitingCards, setExitingCards] = useState([]);
  const [exitAreaHeight, setExitAreaHeight] = useState(0);
  const previewRef = useRef(null);
  const gridRef = useRef(null);
  const cardRefs = useRef(new Map());
  const displayedModulesRef = useRef(modulesData);
  const animationsRef = useRef([]);
  const transitionIdRef = useRef(0);
  const exitTimerRef = useRef(null);
  const finishTimerRef = useRef(null);
  const navigate = useNavigate();

  const categories = useMemo(() => {
    const list = Array.from(new Set(modulesData.map((module) => module.category)));
    return ['All', ...list];
  }, []);

  const filteredModules = useMemo(
    () => getFilteredModules(activeCategory, searchQuery),
    [activeCategory, searchQuery],
  );

  const stopFilterAnimations = useCallback(() => {
    animationsRef.current.forEach((animation) => animation.cancel());
    animationsRef.current = [];
    window.clearTimeout(exitTimerRef.current);
    window.clearTimeout(finishTimerRef.current);
  }, []);

  const transitionTo = useCallback((nextCategory, nextSearchQuery) => {
    const nextModules = getFilteredModules(nextCategory, nextSearchQuery);
    const currentModules = displayedModulesRef.current;
    const currentIds = new Set(currentModules.map((module) => module.id));
    const nextIds = new Set(nextModules.map((module) => module.id));
    const gridBounds = gridRef.current?.getBoundingClientRect();
    const shouldReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const transitionId = transitionIdRef.current + 1;
    transitionIdRef.current = transitionId;

    stopFilterAnimations();
    setExitingCards([]);

    if (shouldReduceMotion || !gridBounds) {
      displayedModulesRef.current = nextModules;
      setDisplayedModules(nextModules);
      setEnteringModuleIds(new Set());
      setExitAreaHeight(0);
      return;
    }

    const firstPositions = new Map();
    currentModules.forEach((module) => {
      const bounds = cardRefs.current.get(module.id)?.getBoundingClientRect();
      if (bounds) firstPositions.set(module.id, bounds);
    });

    const exits = currentModules.reduce((cards, module) => {
      if (nextIds.has(module.id)) return cards;
      const bounds = firstPositions.get(module.id);
      if (!bounds) return cards;

      cards.push({
        module,
        style: {
          left: `${bounds.left - gridBounds.left}px`,
          top: `${bounds.top - gridBounds.top}px`,
          width: `${bounds.width}px`,
          height: `${bounds.height}px`,
        },
      });
      return cards;
    }, []);

    displayedModulesRef.current = nextModules;
    setDisplayedModules(nextModules);
    setEnteringModuleIds(new Set(nextModules.filter((module) => !currentIds.has(module.id)).map((module) => module.id)));
    setExitingCards(exits);
    setExitAreaHeight(exits.length ? gridBounds.height : 0);

    // Two frames allow the new grid to paint before measuring its final positions.
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (transitionId !== transitionIdRef.current) return;

        nextModules.forEach((module) => {
          const first = firstPositions.get(module.id);
          const card = cardRefs.current.get(module.id);
          if (!first || !card) return;

          const last = card.getBoundingClientRect();
          const deltaX = first.left - last.left;
          const deltaY = first.top - last.top;
          if (!deltaX && !deltaY) return;

          const animation = card.animate(
            [
              { transform: `translate(${deltaX}px, ${deltaY}px)` },
              { transform: 'translate(0, 0)' },
            ],
            { duration: FILTER_DURATION, easing: FILTER_EASING },
          );
          animationsRef.current.push(animation);
        });
      });
    });

    exitTimerRef.current = window.setTimeout(() => {
      if (transitionId !== transitionIdRef.current) return;
      setExitingCards([]);
      setExitAreaHeight(0);
    }, FILTER_DURATION);

    finishTimerRef.current = window.setTimeout(() => {
      if (transitionId !== transitionIdRef.current) return;
      animationsRef.current = [];
      setEnteringModuleIds(new Set());
    }, FILTER_DURATION + FILTER_STAGGER_TAIL);
  }, [stopFilterAnimations]);

  const updateFilters = (nextCategory, nextSearchQuery) => {
    setActiveCategory(nextCategory);
    setSearchQuery(nextSearchQuery);
    transitionTo(nextCategory, nextSearchQuery);
  };

  useEffect(() => () => stopFilterAnimations(), [stopFilterAnimations]);

  useEffect(() => {
    if (!selectedModule) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && previewRef.current?.open) {
        event.preventDefault();
        previewRef.current.close();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.__lenis?.stop();
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (!document.querySelector('.modal-overlay')) window.__lenis?.start();
    };
  }, [selectedModule]);

  useEffect(() => {
    const preview = previewRef.current;
    if (selectedModule && preview && !preview.open) preview.showModal();
  }, [selectedModule]);

  const closePreview = () => previewRef.current?.close();

  const handleTileClick = (module) => {
    if (module.id === 19 || module.path === '/abha' || module.shortTitle.toLowerCase().includes('abha')) {
      navigate('/abha');
      return;
    }
    setSelectedModule(module);
  };

  return (
    <section id="modules" className="google-modules-section">
      <div className="container">
        <div className="google-modules-header text-center">
          <h2 className="section-title-google">
            Hospital <span className="text-gradient-gemini">Modules</span>
          </h2>
          <p className="modules-catalog-subtitle text-muted">
            Explore {modulesData.length} unified hospital information management modules engineered for seamless department interoperability.
          </p>
        </div>

        <div className="modules-directory-controls">
          <div className="modules-search-input-wrap">
            <i className="bi bi-search" aria-hidden="true"></i>
            <input
              type="search"
              className="modules-search-field"
              placeholder="Search modules by name, clinical area, or capability..."
              value={searchQuery}
              onChange={(event) => updateFilters(activeCategory, event.target.value)}
              aria-label="Search hospital modules"
            />
            {searchQuery && (
              <button
                type="button"
                className="modules-search-clear"
                onClick={() => updateFilters(activeCategory, '')}
                aria-label="Clear search"
              >
                <i className="bi bi-x" aria-hidden="true"></i>
              </button>
            )}
          </div>

          <div className="modules-category-pills" role="tablist" aria-label="Module categories">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={`modules-cat-pill ${activeCategory === category ? 'active' : ''}`}
                onClick={() => updateFilters(category, searchQuery)}
                role="tab"
                aria-selected={activeCategory === category}
                aria-controls="hospital-module-results"
              >
                {category}
                {category === 'All' ? ` (${modulesData.length})` : ''}
              </button>
            ))}
          </div>

          <div className="modules-results-counter" aria-live="polite">
            Showing <strong>{filteredModules.length}</strong> of {modulesData.length} hospital modules
          </div>
        </div>

        <div
          id="hospital-module-results"
          className="google-modules-grid-shell"
          style={exitAreaHeight ? { minHeight: `${exitAreaHeight}px` } : undefined}
        >
          <div ref={gridRef} className="google-modules-grid">
            {displayedModules.map((module) => (
              <ModuleTile
                key={module.id}
                module={module}
                onClick={handleTileClick}
                isEntering={enteringModuleIds.has(module.id)}
                cardRef={(node) => {
                  if (node) cardRefs.current.set(module.id, node);
                  else cardRefs.current.delete(module.id);
                }}
              />
            ))}
          </div>

          {exitingCards.map(({ module, style }) => (
            <ModuleTile
              key={`exiting-${module.id}`}
              module={module}
              isExiting
              exitStyle={style}
            />
          ))}

          {filteredModules.length === 0 && exitingCards.length === 0 && (
            <div className="modules-empty-state text-center py-5">
              <i className="bi bi-search fs-1 text-muted d-block mb-3" aria-hidden="true"></i>
              <h3>No hospital modules match your criteria</h3>
              <p className="text-muted">Try clearing your search query or selecting “All” categories.</p>
              <button
                type="button"
                className="btn btn-outline-primary btn-sm mt-2"
                onClick={() => updateFilters('All', '')}
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </div>

      <dialog
        ref={previewRef}
        className="module-preview-dialog"
        aria-labelledby="module-preview-title"
        onCancel={(event) => {
          event.preventDefault();
          closePreview();
        }}
        onClose={() => setSelectedModule(null)}
        onClick={(event) => {
          if (event.target === previewRef.current) closePreview();
        }}
      >
        {selectedModule && (
          <div className="module-preview-content">
            <button
              type="button"
              className="module-preview-close"
              onClick={closePreview}
              aria-label="Close module preview"
              autoFocus
            >
              <i className="bi bi-x-lg" aria-hidden="true"></i>
            </button>
            <div className="module-preview-visual" aria-hidden="true">
              {selectedModule.cardImage || selectedModule.iconImage ? (
                <img
                  src={selectedModule.cardImage || selectedModule.iconImage}
                  alt=""
                  className="module-preview-img"
                  width="1280"
                  height="720"
                  loading="eager"
                  decoding="async"
                />
              ) : (
                <i className={`bx ${selectedModule.icon}`}></i>
              )}
            </div>
            <span className="google-modal-cat-badge">{selectedModule.category}</span>
            <h2 id="module-preview-title" className="module-preview-title">
              {selectedModule.title}
            </h2>
            <p className="module-preview-description">{selectedModule.description}</p>
            <ul className="module-preview-features">
              {selectedModule.features.slice(0, 4).map((feature) => (
                <li key={feature}>
                  <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
                  {feature}
                </li>
              ))}
            </ul>
            <div className="module-preview-actions">
              <button
                type="button"
                className="btn-book-demo"
                onClick={() => {
                  closePreview();
                  onOpenModal();
                }}
              >
                Book Demo
              </button>
              <Link
                to={selectedModule.id === 19 ? '/abha' : `/modules/${selectedModule.id}`}
                className="btn-module-know-more"
                onClick={closePreview}
              >
                {selectedModule.id === 19 ? 'Open Full ABHA Suite' : 'View Full Module Spec'}
              </Link>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
