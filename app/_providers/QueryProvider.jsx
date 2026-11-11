"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        gcTime: 5 * 60 * 1000,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        refetchOnMount: true,
        retry: (failureCount, error) => {
          const status = error?.status ?? error?.response?.status;

          if (status === 401 || status === 403 || status === 404) {
            return false;
          }

          return failureCount < 2;
        },
      },
      mutations: {
        retry: (failureCount, error) => {
          const status = error?.status ?? error?.response?.status;

          if (status === 401 || status === 403 || status === 404) {
            return false;
          }

          return failureCount < 1;
        },
      },
    },
  });
}

export default function QueryProvider({ children }) {
  const [queryClient] = useState(() => createQueryClient());

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
