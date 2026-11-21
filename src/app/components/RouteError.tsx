import { useRouteError } from "react-router";
import { AlertTriangle } from "lucide-react";
import { Button } from "./ui/button";

/** Shown instead of a blank page when a screen crashes, with a way back */
export default function RouteError() {
  const error = useRouteError() as Error | undefined;
  if (error) console.error(error);
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md text-center">
        <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong</h1>
        <p className="text-gray-600 mb-6">This page hit an unexpected problem. Reloading usually fixes it. If it keeps happening, contact support and tell us what you were doing.</p>
        <div className="flex gap-3 justify-center">
          <Button onClick={() => window.location.reload()} className="bg-green-600 hover:bg-green-700">Reload page</Button>
          <Button variant="outline" onClick={() => { window.location.hash = "#/"; window.location.reload(); }}>Go to home page</Button>
        </div>
      </div>
    </div>
  );
}
