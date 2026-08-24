import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Badge } from "../components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { GraduationCap, Wallet, CheckCircle, AlertCircle, Clock, DollarSign } from "lucide-react";
import { toast } from "sonner";

export default function Withdrawals() {
  const walletBalance = {
    available: 18500,
    pending: 4000,
    totalEarned: 71200,
  };

  const withdrawalHistory = [
    {
      id: 1,
      amount: 15000,
      bank: "GTBank",
      accountNumber: "0123456789",
      status: "Processed",
      date: "Jan 18, 2026",
      processedDate: "Jan 18, 2026",
    },
    {
      id: 2,
      amount: 12000,
      bank: "Access Bank",
      accountNumber: "0123456789",
      status: "Processed",
      date: "Jan 15, 2026",
      processedDate: "Jan 16, 2026",
    },
    {
      id: 3,
      amount: 10000,
      bank: "GTBank",
      accountNumber: "0123456789",
      status: "Failed",
      date: "Jan 10, 2026",
      failureReason: "Invalid account number",
    },
  ];

  const handleWithdrawal = () => {
    toast.success("Withdrawal request submitted successfully!");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/teacher-dashboard" className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-green-600" />
              <span className="font-bold text-lg">NaijaTeachers</span>
            </Link>
            <Button variant="outline" size="sm" asChild>
              <Link to="/teacher-dashboard">Back to Dashboard</Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">Withdraw Funds</h1>

        {/* Wallet Balance */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-gradient-to-br from-green-600 to-green-700 text-white">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm opacity-90">Available Balance</span>
                <Wallet className="h-5 w-5" />
              </div>
              <p className="text-3xl font-bold">₦{walletBalance.available.toLocaleString()}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Pending (Escrow)</span>
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
              <p className="text-2xl font-bold text-yellow-600">₦{walletBalance.pending.toLocaleString()}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Total Earned</span>
                <DollarSign className="h-5 w-5 text-blue-600" />
              </div>
              <p className="text-2xl font-bold text-blue-600">₦{walletBalance.totalEarned.toLocaleString()}</p>
            </CardContent>
          </Card>
        </div>

        {/* Withdrawal Form */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Request Withdrawal</CardTitle>
            <CardDescription>
              Withdrawals are processed Monday and Thursday at 10:00 AM WAT
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="amount">Withdrawal Amount (NGN)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="Enter amount"
                className="mt-1"
                max={walletBalance.available}
              />
              <div className="flex items-center justify-between mt-2 text-sm text-gray-600">
                <span>Minimum: ₦2,000</span>
                <span>Available: ₦{walletBalance.available.toLocaleString()}</span>
              </div>
            </div>

            <div>
              <Label htmlFor="bank">Bank</Label>
              <Select>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select bank" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gtbank">GTBank</SelectItem>
                  <SelectItem value="access">Access Bank</SelectItem>
                  <SelectItem value="uba">UBA</SelectItem>
                  <SelectItem value="zenith">Zenith Bank</SelectItem>
                  <SelectItem value="firstbank">First Bank</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="accountNumber">Account Number</Label>
              <Input
                id="accountNumber"
                type="text"
                placeholder="0123456789"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="accountName">Account Name</Label>
              <Input
                id="accountName"
                type="text"
                placeholder="Account name (auto-verified)"
                className="mt-1"
                disabled
              />
              <p className="text-xs text-gray-500 mt-1">
                Account name will be verified automatically via Paystack
              </p>
            </div>

            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="pt-4">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Next Processing Window:</span>
                    <Badge>Thursday 10:00 AM WAT</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Expected Arrival:</span>
                    <span className="font-semibold">1-2 business days</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button
              className="w-full bg-green-600 hover:bg-green-700"
              size="lg"
              onClick={handleWithdrawal}
            >
              Confirm Withdrawal
            </Button>
          </CardContent>
        </Card>

        {/* Withdrawal History */}
        <Card>
          <CardHeader>
            <CardTitle>Withdrawal History</CardTitle>
            <CardDescription>Your past withdrawal transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {withdrawalHistory.map((withdrawal) => (
                <div key={withdrawal.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div
                      className={`h-12 w-12 rounded-full flex items-center justify-center ${
                        withdrawal.status === "Processed"
                          ? "bg-green-100"
                          : withdrawal.status === "Pending"
                          ? "bg-yellow-100"
                          : "bg-red-100"
                      }`}
                    >
                      {withdrawal.status === "Processed" ? (
                        <CheckCircle className="h-6 w-6 text-green-600" />
                      ) : withdrawal.status === "Pending" ? (
                        <Clock className="h-6 w-6 text-yellow-600" />
                      ) : (
                        <AlertCircle className="h-6 w-6 text-red-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold">₦{withdrawal.amount.toLocaleString()}</p>
                      <p className="text-sm text-gray-600">
                        {withdrawal.bank} • {withdrawal.accountNumber}
                      </p>
                      {withdrawal.status === "Failed" && (
                        <p className="text-xs text-red-600 mt-1">{withdrawal.failureReason}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant={
                        withdrawal.status === "Processed"
                          ? "default"
                          : withdrawal.status === "Pending"
                          ? "outline"
                          : "destructive"
                      }
                      className={
                        withdrawal.status === "Processed"
                          ? "bg-green-600"
                          : withdrawal.status === "Pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : ""
                      }
                    >
                      {withdrawal.status}
                    </Badge>
                    <p className="text-xs text-gray-500 mt-1">
                      {withdrawal.processedDate || withdrawal.date}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
