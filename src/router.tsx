import { createBrowserRouter } from "react-router";
import { AppLayout } from "@/components/layout/AppLayout";
import { RouteError } from "@/components/layout/RouteError";
import DashboardPage from "@/pages/DashboardPage";
import NotFoundPage from "@/pages/NotFoundPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    hydrateFallbackElement: (
      <div className="p-6 text-sm text-muted-foreground">Chargement…</div>
    ),
    children: [
      {
        errorElement: <RouteError />,
        children: [
          { index: true, element: <DashboardPage /> },
          {
            path: "map",
            // MapLibre ne se télécharge que quand on ouvre la carte
            lazy: async () => ({
              Component: (await import("@/pages/MapPage")).default,
            }),
          },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);