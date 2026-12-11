// Next.js hides the message of any error thrown from a server action in
// production builds, so users would only ever see a generic failure.
// Server actions throw ActionError for messages meant for the user, and
// runAction turns them into a { error } result the client can display.

export class ActionError extends Error {
  constructor(message) {
    super(message);
    this.name = "ActionError";
  }
}

const GENERIC_MESSAGE = "Something went wrong. Please try again.";

export async function runAction(action) {
  try {
    return await action();
  } catch (error) {
    if (error instanceof ActionError) {
      return { error: error.message };
    }

    // Let Next.js handle redirect() and notFound() calls.
    if (typeof error?.digest === "string" && error.digest.startsWith("NEXT_")) {
      throw error;
    }

    console.error("Server action failed:", {
      name: error?.name,
      message: error?.message,
      code: error?.code,
    });

    return { error: GENERIC_MESSAGE };
  }
}
