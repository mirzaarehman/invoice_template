import { useState, useEffect } from 'react'

import { Switch, Route,useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import InvoicePage from "@/pages/invoice";
import NotFound from "@/pages/not-found";
import { Login, } from '@/pages/auth/Login';
import { Signup } from './pages/auth/Signup';
import { ProtectedRoute } from "@/components/ProtectedRoute";
import supabase from './utils/supabase';

function Router() {
  const [location, navigate] = useLocation();

  useEffect(() => {
    const checkAuth = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session && (location === "/login" || location === "/signup")) {
        navigate("/");
      }
    };
    checkAuth();
  }, [location, navigate]);


  return (
    <Switch>
      <Route path="/" component={() => <ProtectedRoute component={InvoicePage} />}/>
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {

  
  
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
