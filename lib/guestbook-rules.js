// Guestbook limits, shared by the guestbook API routes and the guestbook
// page, so the form and the server always agree.

export const MAX_WISHES = 20;
export const MAX_NAME_LENGTH = 40;
export const MAX_MESSAGE_LENGTH = 600;

/**
 * Trims and checks a wish's name and message.
 * Returns { guestName, message } or { error }.
 */
export function validateWishText(rawName, rawMessage) {
  if (typeof rawName !== "string" || typeof rawMessage !== "string") {
    return { error: "A name and message are required." };
  }

  const guestName = rawName.trim();
  const message = rawMessage.trim();

  if (!guestName) return { error: "Please enter your name." };
  if (!message) return { error: "Please enter a birthday wish." };

  if (guestName.length > MAX_NAME_LENGTH) {
    return { error: `Your name must be ${MAX_NAME_LENGTH} characters or fewer.` };
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return { error: `Your wish must be ${MAX_MESSAGE_LENGTH} characters or fewer.` };
  }

  return { guestName, message };
}
