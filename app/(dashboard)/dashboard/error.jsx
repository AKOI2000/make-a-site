"use client";

import { useEffect } from "react";

export default function DashboardError({ error, retry }) {
  useEffect(() => {
    console.error("Dashboard page failed to load:", error);
  }, [error]);

  return (
    <div className="dashboard-error" role="alert">
      <h1 className="dashboard-error__title">This page didn&apos;t load</h1>
      <p className="dashboard-error__text">
        It&apos;s usually a brief connection problem. Your websites are safe.
      </p>
      <button
        type="button"
        className="dashboard-error__button"
        onClick={() => retry()}
      >
        Try again
      </button>
    </div>
  );
}
