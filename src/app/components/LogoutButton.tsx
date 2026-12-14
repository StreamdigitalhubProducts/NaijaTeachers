import { useNavigate } from "react-router";
import { LogOut } from "lucide-react";
import { Button } from "./ui/button";
import { signOut } from "../../lib/apiClient";

export default function LogoutButton({ label = "Logout" }: { label?: string }) {
  const navigate = useNavigate();
  return (
    <Button variant="outline" size="sm" onClick={async () => { await signOut(); navigate("/login"); }}>
      <LogOut className="h-4 w-4 mr-1.5" />{label}
    </Button>
  );
}
