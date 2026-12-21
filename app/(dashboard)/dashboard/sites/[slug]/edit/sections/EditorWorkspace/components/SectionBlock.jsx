"use client";

export default function SectionBlock({
  section,
  index,
  total,
  isOpen,
  summary,
  blockRef,
  onToggleOpen,
  onToggleVisibility,
  onMove,
  children,
}) {
  const panelId = `section-panel-${section.id}`;

  return (
    <li
      className="section-block"
      data-open={isOpen}
      data-hidden={!section.visible}
      ref={blockRef}
    >
      <div className="section-block__header">
        <button
          type="button"
          className="section-block__toggle"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggleOpen}
        >
          <svg
            className="section-block__chevron"
            viewBox="0 0 16 16"
            aria-hidden="true"
          >
            <path d="M6 3.5L10.5 8 6 12.5" />
          </svg>
          <span className="section-block__label">{section.label}</span>
          {summary && <span className="section-block__summary">{summary}</span>}
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={section.visible}
          aria-label={`Show ${section.label}`}
          className="section-block__switch"
          onClick={onToggleVisibility}
        >
          <span className="section-block__switch-thumb" />
        </button>

        <div className="section-block__move">
          <button
            type="button"
            aria-label={`Move ${section.label} up`}
            aria-disabled={index === 0}
            onClick={() => onMove(-1)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 12.5V3.5M4 7.5l4-4 4 4" />
            </svg>
          </button>
          <button
            type="button"
            aria-label={`Move ${section.label} down`}
            aria-disabled={index === total - 1}
            onClick={() => onMove(1)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 3.5v9M4 8.5l4 4 4-4" />
            </svg>
          </button>
        </div>
      </div>

      {/* Kept mounted when closed, so photos load and nothing resets. */}
      <div id={panelId} className="section-block__body" hidden={!isOpen}>
        {children}
      </div>
    </li>
  );
}
