"use client";
import { useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import AppToaster from "./AppToaster";
import NextTopLoader from "nextjs-toploader";
import { makeQueryClient } from "@/lib/queryClient";
import { AuthProvider } from "@/hooks/useAuth";
import { ConfirmProvider } from "@/components/ui/ConfirmProvider";

export default function Providers({ children }) {
  const [client] = useState(makeQueryClient);
  return (
    <QueryClientProvider client={client}>
      <AuthProvider>
        <ConfirmProvider>
          <NextTopLoader color="#0095F6" height={3} showSpinner={false} />
          {children}
          <AppToaster />
        </ConfirmProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
