// app/Provider.tsx
"use client";

import { SessionProvider } from "next-auth/react";
import React from "react"; // Explicitly import React for TS/JSX compatibility

// Define the props for the component
interface AuthProviderProps {
  children: React.ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
  return <SessionProvider>{children}</SessionProvider>;
}