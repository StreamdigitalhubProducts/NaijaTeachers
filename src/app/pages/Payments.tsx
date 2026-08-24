import { Link } from "react-router";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";

export default function Payments() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Payment History</h1>
        <p className="text-gray-600 mb-6">View all your transactions and receipts</p>
        <Button asChild>
          <Link to="/parent-dashboard">Back to Dashboard</Link>
        </Button>
      </Card>
    </div>
  );
}
