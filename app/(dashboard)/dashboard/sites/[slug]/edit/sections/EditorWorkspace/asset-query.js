import { websiteKeys } from "@/app/lib/query-keys";

/**
 * The one definition of a section's photo list, shared by PhotoManager and
 * the block summaries, so every reader of the cache can also fetch it.
 */
export function assetsQueryOptions(websiteId, sectionId) {
  return {
    queryKey: websiteKeys.assets(websiteId, sectionId),
    enabled: Boolean(websiteId && sectionId),
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    queryFn: async () => {
      const response = await fetch(
        `/api/websites/${encodeURIComponent(websiteId)}/assets?sectionId=${encodeURIComponent(sectionId)}`,
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "The uploaded photos could not be retrieved.");
      }

      return (result.assets ?? []).map((asset) => ({
        ...asset,
        caption: asset.caption ?? "",
        altText: asset.altText ?? "",
      }));
    },
  };
}
