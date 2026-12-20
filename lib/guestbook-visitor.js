// The anonymous visitor cookie that limits guests to one wish per round.
// Shared by the guestbook API (which sets it) and the guestbook page (which
// reads it to show a returning guest their wish).

export const VISITOR_COOKIE = "gift_guest_visitor";

export function isValidVisitorId(value) {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    )
  );
}
