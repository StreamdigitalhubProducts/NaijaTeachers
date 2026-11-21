import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router";
import { toast } from "sonner";
import { Toaster } from "./ui/sonner";
import { apiClient } from "../../lib/apiClient";

/** Paystack redirects back to /?paystack=1&reference=… — verify the payment, then return to where checkout started */
function usePaystackCallback() {
  const navigate = useNavigate();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reference = params.get("reference");
    if (!params.get("paystack") || !reference) return;
    window.history.replaceState(null, "", window.location.pathname + window.location.hash);
    const returnTo = sessionStorage.getItem("paystack:returnTo") || "/parent-dashboard";
    sessionStorage.removeItem("paystack:returnTo");
    apiClient<{ status: string }>(`/payments/${reference}/verify`, { method: "POST", data: {} })
      .then(r => {
        if (r.status === "successful") toast.success("Payment confirmed. Thank you!");
        else toast.error("Payment was not completed.");
      })
      .catch(e => toast.error(e.message))
      .finally(() => navigate(returnTo));
  }, [navigate]);
}

export default function Layout() {
  usePaystackCallback();
  return (
    <div className="min-h-screen bg-background">
      <Outlet />
      <Toaster richColors position="top-right" />
    </div>
  );
}
