import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { toast } from "@/hooks/use-toast";
import { logoutUser } from "@/lib/supabseAuth";

export function LogoutButton() {
    const [_, navigate] = useLocation();

    const handleLogout = async () => {
        try {
            await logoutUser();
            localStorage.removeItem("sb-access-token");
            toast({
                title: "Logged Out",
                description: "You have been successfully logged out.",
            });
            navigate("/login");
        } catch (error) {
            toast({
                title: "Logout Failed",
                description: "An error occurred while logging out.",
                variant: "destructive",
            });
            console.error("Logout error:", error);
        }
    };

    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
            className="text-red-500 hover:bg-red-500/10 hover:text-red-600 transition-colors"
        >
            <LogOut className="h-5 w-5" />
        </Button>

    );
}
