import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { useState } from "react";
import AdminPanel from "./components/AdminPanel";
import Header from "./components/Header";
import PDFGrid from "./components/PDFGrid";
import UploadPDF from "./components/UploadPDF";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useIsCallerAdmin } from "./hooks/useQueries";

const queryClient = new QueryClient();

function AppContent() {
  const { identity } = useInternetIdentity();
  const { data: isAdmin = false } = useIsCallerAdmin();
  const [activeTab, setActiveTab] = useState<"library" | "upload" | "admin">(
    "library",
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        isAdmin={isAdmin}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <main className="flex-1 container mx-auto px-4 py-10">
        {activeTab === "library" && <PDFGrid isAdmin={isAdmin} />}
        {activeTab === "upload" && identity && isAdmin && <UploadPDF />}
        {activeTab === "admin" && identity && isAdmin && <AdminPanel />}

        {(activeTab === "upload" || activeTab === "admin") && !identity && (
          <div className="text-center py-24">
            <p className="font-display text-2xl text-foreground">
              Please log in to access this section.
            </p>
          </div>
        )}
        {(activeTab === "upload" || activeTab === "admin") &&
          identity &&
          !isAdmin && (
            <div className="text-center py-24">
              <p className="font-display text-2xl text-foreground">
                Administrator access required.
              </p>
            </div>
          )}
      </main>

      <footer className="border-t border-border py-6 text-center">
        <p className="text-sm text-muted-foreground font-body">
          © {new Date().getFullYear()}. Built with{" "}
          <span aria-hidden="true">♥</span> using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>

      <Toaster richColors position="bottom-right" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}
