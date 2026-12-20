// Shared by the guestbook page (server) and its form (client).

export { MAX_WISHES, MAX_NAME_LENGTH, MAX_MESSAGE_LENGTH } from "@/lib/guestbook-rules";
export const MAX_PHOTO_SIZE = 10 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** The birthday person's name, as entered when the website was made. */
export function getRecipientName(website) {
  const name = website?.content?.recipientName;
  return typeof name === "string" && name.trim() ? name.trim() : null;
}

const THEME_VARIABLES = {
  background: "--gb-bg",
  surface: "--gb-surface",
  text: "--gb-text",
  ink: "--gb-ink",
  muted: "--gb-muted",
  line: "--gb-line",
  lineStrong: "--gb-line-strong",
  field: "--gb-field",
  danger: "--gb-danger",
  avatarTone: "--gb-avatar-tone",
  bodyFont: "--gb-font",
  displayFont: "--gb-display",
};

/**
 * The template's guestbook theme as CSS custom properties for the page's
 * style attribute. Keys the template leaves out keep the stylesheet's
 * neutral light defaults.
 */
export function getGuestbookThemeStyle(template) {
  const theme = template?.guestbookTheme ?? {};
  const style = {};

  for (const [key, variable] of Object.entries(THEME_VARIABLES)) {
    if (typeof theme[key] === "string" && theme[key]) style[variable] = theme[key];
  }

  return style;
}
