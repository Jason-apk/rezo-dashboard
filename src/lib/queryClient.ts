import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: true,
      // Le polling se met en pause tout seul quand l'onglet est caché
      // (refetchIntervalInBackground vaut false par défaut).
    },
  },
});