import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Badge } from "../components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { GraduationCap, Wallet, CheckCircle, AlertCircle, Clock, DollarSign, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useApi } from "../../hooks/useApi";
import { api } from "../../lib/apiClient";
import { usePlatformConfig } from "../../lib/platform";

export default function Withdrawals() {
  const { data, isLoading, refetch } = useApi<any>("/teachers/me/wallet");
  const { data: bankData } = useApi<{ banks: { code: string; name: string }[] }>("/banks");
  const [amount, setAmount] = useState("");
  const [bankAccountId, setBankAccountId] = useState("");
  const [adding, setAdding] = useState(false);
  const [newBank, setNewBank] = useState({ bankCode: "", accountNumber: "" });
  const [busy, setBusy] = useState(false);
  const config = usePlatformConfig();
  const minWithdrawal = config?.minWithdrawal ?? 2000;

  const walletBalance = data?.walletBalance || { available: 0, pending: 0, totalEarned: 0 };
  const accounts: any[] = data?.bankAccounts || [];
  const withdrawalHistory: any[] = data?.withdrawals || [];

  useEffect(() => {
    if (!bankAccountId && accounts[0]) setBankAccountId(accounts[0].id);
    if (data && !accounts.length) setAdding(true);
  }, [data]);

  async function addAccount() {
    if (!newBank.bankCode) { toast.error("Select your bank"); return; }
    if (!/^\d{10}$/.test(newBank.accountNumber)) { toast.error("Account number must be 10 digits"); return; }
    setBusy(true);
    try {
      const acct = await api.post("/teachers/me/bank-accounts", newBank);
      toast.success(`Account verified with your bank: ${acct.accountName}`);
      setNewBank({ bankCode: "", accountNumber: "" });
      setAdding(false);
      setBankAccountId(acct.id);
      refetch();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeAccount(id: string) {
    if (!confirm("Remove this bank account?")) return;
    try {
      await api.delete(`/teachers/me/bank-accounts/${id}`);
      if (bankAccountId === id) setBankAccountId("");
      refetch();
    } catch (e: any) {
      toast.error(e.message);
    }
  }

  const handleWithdrawal = async () => {
    const value = Number(amount);
    if (!value || value < minWithdrawal) { toast.error(`Minimum withdrawal is ₦${minWithdrawal.toLocaleString()}`); return; }
    if (value > walletBalance.available) { toast.error("Amount is more than your available balance"); return; }
    if (!bankAccountId) { toast.error("Add a bank account first"); return; }
    setBusy(true);
    try {
      await api.post("/teachers/me/withdrawals", { amount: value, bankAccountId });
      toast.success("Withdrawal request submitted successfully!");
      setAmount("");
      refetch();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const selected = accounts.find(a => a.id === bankAccountId);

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
              Each request is reviewed by our team and sent to your bank by Paystack Transfer. You'll get a notification when it's paid.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {data && !data.verified && (
              <div className="flex gap-2 text-sm bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg p-3">
                <AlertCircle className="h-4 w-4 mt-0.5" />Your account must be verified before you can withdraw.
              </div>
            )}
            <div>
              <Label htmlFor="amount">Withdrawal Amount (NGN)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="Enter amount"
                className="mt-1"
                min={minWithdrawal}
                max={walletBalance.available}
                value={amount}
                onChange={e => setAmount(e.target.value)}
              />
              <div className="flex items-center justify-between mt-2 text-sm text-gray-600">
                <span>Minimum: ₦{minWithdrawal.toLocaleString()}</span>
                <button type="button" className="hover:underline" onClick={() => setAmount(String(walletBalance.available))}>Available: ₦{walletBalance.available.toLocaleString()}</button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>Payout Account</Label>
                {!adding && <button type="button" className="text-xs text-green-700 hover:underline flex items-center gap-1" onClick={() => setAdding(true)}><Plus className="h-3 w-3" />Add account</button>}
              </div>
              {accounts.length > 0 && (
                <div className="mt-2 space-y-2">
                  {accounts.map(a => (
                    <label key={a.id} className={`flex items-center justify-between border rounded-lg px-3 py-2.5 text-sm cursor-pointer ${bankAccountId === a.id ? "border-green-600 bg-green-50" : "border-gray-200"}`}>
                      <span className="flex items-center gap-3">
                        <input type="radio" name="bank" checked={bankAccountId === a.id} onChange={() => setBankAccountId(a.id)} />
                        <span><span className="font-medium">{a.bankName}</span> · {a.accountNumber}<br /><span className="text-xs text-gray-500">{a.accountName}</span></span>
                      </span>
                      <button type="button" onClick={e => { e.preventDefault(); removeAccount(a.id); }} className="text-gray-300 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {adding && (
              <div className="border rounded-lg p-4 space-y-4 bg-gray-50">
                <div>
                  <Label htmlFor="bank">Bank</Label>
                  <Select value={newBank.bankCode} onValueChange={v => setNewBank(p => ({ ...p, bankCode: v }))}>
                    <SelectTrigger className="mt-1 bg-white">
                      <SelectValue placeholder="Select bank" />
                    </SelectTrigger>
                    <SelectContent>
                      {(bankData?.banks || []).map(b => <SelectItem key={b.code} value={b.code}>{b.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="accountNumber">Account Number</Label>
                  <Input
                    id="accountNumber"
                    type="text"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="0123456789"
                    className="mt-1 bg-white"
                    value={newBank.accountNumber}
                    onChange={e => setNewBank(p => ({ ...p, accountNumber: e.target.value.replace(/\D/g, "") }))}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Account name is verified automatically via Paystack
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button type="button" size="sm" className="bg-green-600 hover:bg-green-700" disabled={busy} onClick={addAccount}>Verify & Save Account</Button>
                  {accounts.length > 0 && <Button type="button" size="sm" variant="outline" onClick={() => setAdding(false)}>Cancel</Button>}
                </div>
              </div>
            )}

            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="pt-4">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Minimum withdrawal:</span>
                    <span className="font-semibold">₦{minWithdrawal.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">How it's paid:</span>
                    <span className="font-semibold">Paystack Transfer to your bank</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button
              className="w-full bg-green-600 hover:bg-green-700"
              size="lg"
              disabled={busy || isLoading || !data?.verified}
              onClick={handleWithdrawal}
            >
              Confirm Withdrawal{selected && amount ? ` of ₦${Number(amount).toLocaleString()} to ${selected.bankName}` : ""}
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
              {withdrawalHistory.length === 0 && <p className="text-sm text-gray-500 text-center py-6">No withdrawals yet.</p>}
              {withdrawalHistory.map((withdrawal) => (
                <div key={withdrawal.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div
                      className={`h-12 w-12 rounded-full flex items-center justify-center ${
                        withdrawal.status === "Processed"
                          ? "bg-green-100"
                          : withdrawal.status === "Failed"
                          ? "bg-red-100"
                          : withdrawal.status === "Processing"
                          ? "bg-blue-100"
                          : "bg-yellow-100"
                      }`}
                    >
                      {withdrawal.status === "Processed" ? (
                        <CheckCircle className="h-6 w-6 text-green-600" />
                      ) : withdrawal.status === "Failed" ? (
                        <AlertCircle className="h-6 w-6 text-red-600" />
                      ) : (
                        <Clock className="h-6 w-6 text-yellow-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold">₦{withdrawal.amount.toLocaleString()}</p>
                      <p className="text-sm text-gray-600">
                        {withdrawal.bank} • {withdrawal.accountNumber}
                      </p>
                      {withdrawal.status === "Failed" && withdrawal.failureReason && (
                        <p className="text-xs text-red-600 mt-1">{withdrawal.failureReason} — funds returned to your balance</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant={withdrawal.status === "Processed" ? "default" : withdrawal.status === "Failed" ? "destructive" : "outline"}
                      className={
                        withdrawal.status === "Processed"
                          ? "bg-green-600"
                          : withdrawal.status === "Failed"
                          ? ""
                          : withdrawal.status === "Processing"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-yellow-100 text-yellow-800"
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
