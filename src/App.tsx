import { useState, useEffect } from 'react'

import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import InvoicePage from "@/pages/invoice";
import NotFound from "@/pages/not-found";
import supabase from './utils/supabase';

function Router() {
  return (
    <Switch>
      <Route path="/" component={InvoicePage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {

  useEffect(()=> {
    const testConnection  = async()=>{
      try {
        const {data,error} = await supabase.from('invoices').select('*').limit(1);
        if (error) {
          console.error("Supabase connection test failed:", error);
        } else {
          console.log("Supabase connection test succeeded:", data);
        }
      } catch (error) {
        console.error("Supabase connection test failed:", error);
      }
    }
    testConnection();
  }, [])
  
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
