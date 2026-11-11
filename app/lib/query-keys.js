export const websiteKeys = {
  all: ["websites"],
  lists: () => [...websiteKeys.all, "list"],
  details: () => [...websiteKeys.all, "detail"],
  detail: (websiteId) => [...websiteKeys.details(), websiteId],
  sections: (websiteId) => [...websiteKeys.detail(websiteId), "sections"],
  section: (websiteId, sectionId) => [
    ...websiteKeys.sections(websiteId),
    sectionId,
  ],
  assets: (websiteId, sectionId) => [
    ...websiteKeys.section(websiteId, sectionId),
    "assets",
  ],
  settings: (websiteId) => [...websiteKeys.detail(websiteId), "settings"],
  finalPhotograph: (websiteId) => [
    ...websiteKeys.detail(websiteId),
    "final-photograph",
  ],
};

export const dashboardKeys = {
  websites: () => websiteKeys.lists(),
  website: (websiteId) => websiteKeys.detail(websiteId),
  section: (websiteId, sectionId) => websiteKeys.section(websiteId, sectionId),
  sectionAssets: (websiteId, sectionId) =>
    websiteKeys.assets(websiteId, sectionId),
  finalPhotograph: (websiteId) => websiteKeys.finalPhotograph(websiteId),
};
