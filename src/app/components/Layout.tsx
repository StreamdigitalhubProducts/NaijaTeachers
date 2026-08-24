import { Outlet } from "react-router";
import { Toaster } from "./ui/sonner";

export default function Layout() {
  return (
    <div className="min-h-screen bg-background">
      <Outlet />
      <Toaster />
    </div>
  );
}
