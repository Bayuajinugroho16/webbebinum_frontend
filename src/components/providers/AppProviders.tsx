"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Toaster } from "sonner";

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  const pathname = usePathname();

  useEffect(() => {
    localStorage.removeItem("tendabwi_token");

    const handleExpiredSession = () => {
      queryClient.clear();
      const target = pathname?.startsWith("/admin") ? "/admin" : "/login";
      if (window.location.pathname !== target) {
        window.location.replace(target);
      } else {
        window.location.reload();
      }
    };

    window.addEventListener("tendabwi:auth-expired", handleExpiredSession);
    return () => window.removeEventListener("tendabwi:auth-expired", handleExpiredSession);
  }, [pathname, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster position="top-right" richColors closeButton />
    </QueryClientProvider>
  );
}
