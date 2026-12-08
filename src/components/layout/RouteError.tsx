import { isRouteErrorResponse, Link, useRouteError } from "react-router";

export function RouteError() {
  const error = useRouteError();

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "Erreur inconnue";

  return (
    <div role="alert" className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="text-lg font-semibold">Une erreur est survenue</p>
      <p className="max-w-md break-words text-sm text-muted-foreground">{message}</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-md border px-3 py-1.5 text-sm transition-colors hover:bg-muted"
        >
          Recharger
        </button>
        <Link to="/" className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground">
          Retour au dashboard
        </Link>
      </div>
    </div>
  );
}