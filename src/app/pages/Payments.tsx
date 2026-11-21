import { Link } from "react-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { GraduationCap } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { dashboardPath, getSessionUser } from "../../lib/apiClient";

const STATUS_CLASS: Record<string, string> = {
  successful: "bg-green-100 text-green-700", credit: "bg-green-100 text-green-700", refunded: "bg-orange-100 text-orange-700",
  pending: "bg-yellow-100 text-yellow-700", failed: "bg-red-100 text-red-700", debit: "bg-blue-100 text-blue-700",
};

export default function Payments() {
  const user = getSessionUser();
  const isTeacher = user?.role.toLowerCase() === "teacher";
  const { data, isLoading } = useApi<{ transactions: any[] }>("/payments/history");
  const rows = data?.transactions || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-green-600" />
            <span className="font-bold text-lg">NaijaTeachers</span>
          </Link>
          <Button variant="outline" size="sm" asChild>
            <Link to={dashboardPath(user?.role)}>Back to Dashboard</Link>
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle>{isTeacher ? "Wallet Activity" : "Payment History"}</CardTitle>
            <CardDescription>{isTeacher ? "Escrow, releases, course sales and withdrawals" : "All your session and course payments"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading && <p className="text-sm text-gray-500">Loading…</p>}
            {!isLoading && rows.length === 0 && <p className="text-sm text-gray-500 text-center py-10">No transactions yet.</p>}
            {rows.map(t => (
              <div key={t.id} className="flex items-center justify-between p-4 border rounded-lg bg-white">
                <div>
                  <p className="font-semibold text-sm">{t.description}</p>
                  <p className="text-xs text-gray-500">{[t.teacher, t.date, t.reference].filter(Boolean).join(" · ")}</p>
                </div>
                <div className="text-right">
                  <p className={`font-bold ${t.amount < 0 ? "text-red-600" : ""}`}>{t.amount < 0 ? "-" : ""}₦{Math.abs(t.amount).toLocaleString()}</p>
                  <Badge className={`text-[10px] ${STATUS_CLASS[t.status] ?? "bg-gray-100 text-gray-700"}`}>{t.status}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
