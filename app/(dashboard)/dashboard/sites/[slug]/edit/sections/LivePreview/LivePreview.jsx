"use client";

import { useEffect, useRef, useState } from "react";
import { useEditor } from "../../editor-context";
import "./LivePreview.scss";

const WIDTHS = { phone: 390, wide: 1280 };
// Wait for typing-and-tabbing bursts of saves to settle before reloading.
const RELOAD_DELAY = 600;
const FADE = 150;
// The preview route streams in behind its "Loading website" screen. A frame
// is only shown once that screen has gone, or after this long regardless.
const CONTENT_TIMEOUT = 10000;
const LOADER_SELECTOR = ".website-loading";

// Phones show no scrollbar, and a desktop one looks out of place in a
// scaled-down preview. The page still scrolls; only the bar is hidden.
const HIDE_SCROLLBAR_CSS =
  "html{scrollbar-width:none}html::-webkit-scrollbar{display:none}";

function hideScrollbar(frame) {
  try {
    const doc = frame?.contentDocument;
    if (!doc?.head || doc.getElementById("live-preview-scrollbar")) return;
    const style = doc.createElement("style");
    style.id = "live-preview-scrollbar";
    style.textContent = HIDE_SCROLLBAR_CSS;
    doc.head.append(style);
  } catch {
    // Not same-origin: leave the frame as it is.
  }
}

/** Resolves once the frame's document no longer shows the route loader. */
function waitForContent(frame) {
  return new Promise((resolve) => {
    let doc;

    try {
      doc = frame?.contentDocument;
    } catch {
      resolve();
      return;
    }

    if (!doc?.body || !doc.querySelector(LOADER_SELECTOR)) {
      resolve();
      return;
    }

    const finish = () => {
      observer.disconnect();
      clearTimeout(timer);
      resolve();
    };
    const observer = new MutationObserver(() => {
      if (!doc.querySelector(LOADER_SELECTOR)) finish();
    });
    const timer = setTimeout(finish, CONTENT_TIMEOUT);

    observer.observe(doc.body, { childList: true, subtree: true });
  });
}

/**
 * The owner preview page in a frame, scaled to fit. After each save a new
 * frame loads underneath, fades in over the old one at the same scroll
 * position, then the old one is dropped, so the preview never flashes.
 */
export default function LivePreview({ slug }) {
  const { previewVersion } = useEditor();
  const [mode, setMode] = useState("phone");
  const [box, setBox] = useState(null);
  const [shown, setShown] = useState(0);
  const [latest, setLatest] = useState(0);
  const [loaded, setLoaded] = useState(() => new Set());
  const stageRef = useRef(null);
  const frames = useRef(new Map());

  // Debounced: saves in quick succession reload once.
  useEffect(() => {
    if (previewVersion === 0) return;
    const timer = setTimeout(() => setLatest(previewVersion), RELOAD_DELAY);
    return () => clearTimeout(timer);
  }, [previewVersion]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBox({ width, height });
    });

    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  async function handleLoad(version) {
    const frame = frames.current.get(version);
    hideScrollbar(frame);
    await waitForContent(frame);

    // A newer save may have replaced this frame while it was loading.
    if (!frames.current.has(version)) return;

    const previous = frames.current.get(shown);

    // Same-origin, so the new frame can open where the old one was.
    try {
      const y = previous?.contentWindow?.scrollY ?? 0;
      if (version !== shown && y) frame?.contentWindow?.scrollTo(0, y);
    } catch {
      // Ignore: scroll restore is a nicety.
    }

    setLoaded((current) => new Set(current).add(version));

    if (version !== shown) {
      setTimeout(() => setShown(version), FADE);
    }
  }

  const width = WIDTHS[mode];
  const scale = box ? Math.min(1, box.width / width) : 1;
  const height = box ? box.height / scale : 0;
  const versions = latest === shown ? [shown] : [shown, latest];
  const src = `/dashboard/sites/${slug}/preview`;

  return (
    <section className="live-preview" aria-label="Live preview">
      <div className="live-preview__toolbar">
        <p className="live-preview__title">Live preview</p>

        <div className="live-preview__modes" role="radiogroup" aria-label="Preview width">
          {Object.keys(WIDTHS).map((key) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={mode === key}
              className="live-preview__mode"
              onClick={() => setMode(key)}
            >
              {key === "phone" ? "Phone" : "Wide"}
            </button>
          ))}
        </div>
      </div>

      <div className="live-preview__stage" ref={stageRef}>
        {box && (
          <div
            className="live-preview__viewport"
            style={{
              width: width * scale,
              height: box.height,
            }}
          >
            {versions.map((version) => (
              <iframe
                key={`${slug}-${version}`}
                ref={(node) => {
                  if (node) frames.current.set(version, node);
                  else frames.current.delete(version);
                }}
                src={version ? `${src}?v=${version}` : src}
                title="Live preview of your website"
                className="live-preview__frame"
                data-ready={loaded.has(version)}
                tabIndex={version === shown ? 0 : -1}
                aria-hidden={version !== shown}
                onLoad={() => handleLoad(version)}
                style={{
                  width,
                  height,
                  transform: `scale(${scale})`,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
