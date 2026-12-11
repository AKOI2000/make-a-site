"use client";

import { useEffect, useRef, useState } from "react";
import { EditorProvider } from "./editor-context";
import EditorHeader from "./sections/EditorHeader/EditorHeader";
import SectionControls from "./sections/EditorWorkspace/SectionControls";
import LivePreview from "./sections/LivePreview/LivePreview";

// Below this width the preview column is dropped for a "Preview" link.
const PREVIEW_MIN_WIDTH = 960;

export default function EditorShell({ website, sections }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width);
    });

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const showPreview = width !== null && width >= PREVIEW_MIN_WIDTH;

  return (
    <EditorProvider>
      <div className="editor-shell" ref={ref} data-preview={showPreview}>
        <EditorHeader website={website} showPreviewLink={width !== null && !showPreview} />

        <div className="editor-shell__body">
          <div className="editor-shell__panel">
            <SectionControls
              websiteId={website.id}
              slug={website.slug}
              initialSections={sections}
              initialContent={website.content}
              initialGuestbookEmail={website.guestbookEmail ?? ""}
              initialGuestbook={website.guestbook}
              isPublished={website.status === "PUBLISHED"}
            />
          </div>

          {showPreview && (
            <div className="editor-shell__preview">
              <LivePreview slug={website.slug} />
            </div>
          )}
        </div>
      </div>
    </EditorProvider>
  );
}
