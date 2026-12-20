"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { EditorProvider } from "./editor-context";
import EditorHeader from "./sections/EditorHeader/EditorHeader";
import SectionControls from "./sections/EditorWorkspace/SectionControls";
import LivePreview from "./sections/LivePreview/LivePreview";

// Below this width the preview column is dropped for a "Preview" link.
const PREVIEW_MIN_WIDTH = 960;

export default function EditorShell({ website, sections }) {
  const router = useRouter();
  const ref = useRef(null);
  const [width, setWidth] = useState(null);
  const [siteMeta, setSiteMeta] = useState({
    title: website.title,
    slug: website.slug,
  });

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width);
    });

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function handleDetailsSaved(result) {
    setSiteMeta({
      title: result.title,
      slug: result.slug,
    });

    if (result.slugChanged) {
      router.replace(`/dashboard/sites/${result.slug}/edit`);
    }
    router.refresh();
  }

  const liveWebsite = {
    ...website,
    title: siteMeta.title,
    slug: siteMeta.slug,
  };

  const showPreview = width !== null && width >= PREVIEW_MIN_WIDTH;

  return (
    <EditorProvider>
      <div className="editor-shell" ref={ref} data-preview={showPreview}>
        <EditorHeader
          website={liveWebsite}
          showPreviewLink={width !== null && !showPreview}
        />

        <div className="editor-shell__body">
          <div className="editor-shell__panel">
            <SectionControls
              websiteId={website.id}
              title={siteMeta.title}
              slug={siteMeta.slug}
              initialTemplateId={website.templateId}
              initialSections={sections}
              initialContent={website.content}
              initialGuestbookEmail={website.guestbookEmail ?? ""}
              initialGuestbook={website.guestbook}
              isPublished={website.status === "PUBLISHED"}
              onDetailsSaved={handleDetailsSaved}
            />
          </div>

          {showPreview && (
            <div className="editor-shell__preview">
              <LivePreview slug={siteMeta.slug} />
            </div>
          )}
        </div>
      </div>
    </EditorProvider>
  );
}
