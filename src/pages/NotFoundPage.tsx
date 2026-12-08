import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
      <p className="text-lg font-semibold">Page introuvable</p>
      <Link to="/" className="text-sm text-primary underline underline-offset-4">
        Retour au dashboard
      </Link>
    </div>
  );
}