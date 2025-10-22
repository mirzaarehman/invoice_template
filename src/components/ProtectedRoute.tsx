import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";

interface Props {
  component: React.ComponentType;
}

export function ProtectedRoute({ component: Component }: Props) {
  const { user, loading } = useAuth();
  const [_, navigate] = useLocation();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/login");
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-lg">
        Checking authentication...
      </div>
    );
  }

  return user ? <Component /> : null;
}
