"use client";

export default function PhotoStatus({ isLoading, message, error }) {
  if (error) {
    return (
      <p className="photo-manager__status photo-manager__status--error" role="alert">
        {error}
      </p>
    );
  }

  return (
    <p className="photo-manager__status" role="status">
      {isLoading ? "Loading photos…" : message}
    </p>
  );
}
