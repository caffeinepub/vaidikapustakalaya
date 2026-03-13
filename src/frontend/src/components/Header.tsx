import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, Copy, Loader2, LogIn, LogOut } from "lucide-react";
import React, { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface HeaderProps {
  isAdmin: boolean;
  activeTab: "library" | "upload" | "admin";
  onTabChange: (tab: "library" | "upload" | "admin") => void;
}

export default function Header({
  isAdmin,
  activeTab,
  onTabChange,
}: HeaderProps) {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const [copied, setCopied] = useState(false);

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === "logging-in";
  const principalId = identity?.getPrincipal().toText() ?? null;

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: any) {
        if (error?.message === "User is already authenticated") {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  const handleCopy = () => {
    if (principalId) {
      navigator.clipboard.writeText(principalId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <header className="border-b border-border bg-card">
      <div className="relative overflow-hidden" style={{ height: "200px" }}>
        <img
          src="/assets/generated/hero-banner.dim_1200x300.jpg"
          alt=""
          className="w-full h-full object-cover object-center"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/50" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <div className="flex items-center gap-3 mb-1">
            <BookOpen className="h-7 w-7 text-yellow-200 drop-shadow" />
          </div>
          <h1 className="font-display text-3xl md:text-5xl font-bold text-yellow-50 drop-shadow-lg tracking-wide">
            वैदिकपुस्तकालयः
          </h1>
          <p className="text-yellow-100/80 text-sm mt-2 font-body tracking-widest italic">
            विद्याधनं सर्वधनात् प्रधाणम्
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <nav className="flex items-center gap-1">
          <Button
            variant={activeTab === "library" ? "default" : "ghost"}
            size="sm"
            onClick={() => onTabChange("library")}
            data-ocid="nav.library.link"
            className="font-body"
          >
            Library
          </Button>
          {isAuthenticated && isAdmin && (
            <Button
              variant={activeTab === "admin" ? "default" : "ghost"}
              size="sm"
              onClick={() => onTabChange("admin")}
              data-ocid="nav.admin.link"
              className="font-body"
            >
              Admin Panel
            </Button>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {isAuthenticated && principalId && (
            <div className="flex items-center gap-1 bg-muted rounded px-2 py-1 max-w-xs">
              <span
                className="text-xs text-muted-foreground font-mono truncate"
                title={principalId}
              >
                {principalId}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-5 w-5 shrink-0"
                onClick={handleCopy}
                data-ocid="principal.copy.button"
                title="Copy principal ID"
              >
                <Copy className="h-3 w-3" />
              </Button>
              {copied && (
                <span className="text-xs text-green-600 shrink-0">Copied!</span>
              )}
            </div>
          )}

          <Button
            variant={isAuthenticated ? "outline" : "default"}
            size="sm"
            onClick={handleAuth}
            disabled={isLoggingIn}
            data-ocid="auth.button"
            className="font-body shrink-0"
          >
            {isLoggingIn ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : isAuthenticated ? (
              <LogOut className="h-4 w-4 mr-2" />
            ) : (
              <LogIn className="h-4 w-4 mr-2" />
            )}
            {isLoggingIn
              ? "Logging in..."
              : isAuthenticated
                ? "Logout"
                : "Login"}
          </Button>
        </div>
      </div>
    </header>
  );
}
