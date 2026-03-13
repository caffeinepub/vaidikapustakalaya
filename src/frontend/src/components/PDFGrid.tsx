import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Search } from "lucide-react";
import React, { useMemo, useState } from "react";
import { useDebounce } from "../hooks/useDebounce";
import {
  useListCategories,
  useListPDFsByCategory,
  useSearchPDFs,
} from "../hooks/useQueries";
import PDFCard from "./PDFCard";

const SKELETON_KEYS = ["a", "b", "c", "d", "e", "f", "g", "h"];

interface PDFGridProps {
  isAdmin: boolean;
}

export default function PDFGrid({ isAdmin }: PDFGridProps) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const debouncedSearch = useDebounce(search, 350);

  const { data: categories = [] } = useListCategories();

  // All PDFs (searched or all)
  const {
    data: allPdfs,
    isLoading: allLoading,
    isError: allError,
  } = useSearchPDFs(debouncedSearch);

  // Category-filtered PDFs
  const {
    data: categoryPdfs,
    isLoading: categoryLoading,
    isError: categoryError,
  } = useListPDFsByCategory(activeCategory === "all" ? "" : activeCategory);

  const isLoading = activeCategory === "all" ? allLoading : categoryLoading;
  const isError = activeCategory === "all" ? allError : categoryError;

  const pdfs = useMemo(() => {
    if (activeCategory === "all") {
      return allPdfs ?? [];
    }
    const base = categoryPdfs ?? [];
    if (!debouncedSearch.trim()) return base;
    const q = debouncedSearch.toLowerCase();
    return base.filter((p) => p.title.toLowerCase().includes(q));
  }, [activeCategory, allPdfs, categoryPdfs, debouncedSearch]);

  return (
    <div className="space-y-6">
      {/* Search bar */}
      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search scriptures and texts…"
          className="pl-10 font-body bg-card border-border"
          data-ocid="library.search_input"
        />
      </div>

      {/* Category Tabs */}
      <Tabs
        value={activeCategory}
        onValueChange={(v) => {
          setActiveCategory(v);
          setSearch("");
        }}
      >
        <TabsList
          className="flex-wrap h-auto gap-1 bg-muted/50 p-1 rounded-lg"
          data-ocid="library.tab"
        >
          <TabsTrigger
            value="all"
            className="font-body text-sm data-[state=active]:bg-card data-[state=active]:shadow-sm"
            data-ocid="library.all.tab"
          >
            All
          </TabsTrigger>
          {categories.map((cat) => (
            <TabsTrigger
              key={cat}
              value={cat}
              className="font-body text-sm data-[state=active]:bg-card data-[state=active]:shadow-sm"
              data-ocid={"library.category.tab"}
            >
              {cat}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeCategory} className="mt-6">
          {isLoading && (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              data-ocid="library.loading_state"
            >
              {SKELETON_KEYS.map((k) => (
                <div
                  key={k}
                  className="rounded-lg overflow-hidden border border-border"
                >
                  <Skeleton className="h-1" />
                  <div className="p-4 space-y-3">
                    <div className="flex gap-3">
                      <Skeleton className="h-9 w-9 rounded shrink-0" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-3 w-2/3" />
                      </div>
                    </div>
                    <Skeleton className="h-14 w-full" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {isError && (
            <div
              className="text-center py-16 text-destructive"
              data-ocid="library.error_state"
            >
              <p className="font-display text-xl">
                Unable to load the library.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Please refresh and try again.
              </p>
            </div>
          )}

          {!isLoading && !isError && pdfs.length === 0 && (
            <div
              className="text-center py-24 space-y-4"
              data-ocid="library.empty_state"
            >
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted">
                <BookOpen className="h-10 w-10 text-muted-foreground" />
              </div>
              <div>
                <p className="font-display text-2xl text-foreground">
                  {search
                    ? "No texts found"
                    : activeCategory === "all"
                      ? "The library awaits"
                      : `No texts in "${activeCategory}"`}
                </p>
                <p className="text-muted-foreground mt-1 text-sm">
                  {search
                    ? `No manuscripts match "${search}"`
                    : activeCategory === "all"
                      ? "Upload your first sacred text to begin the collection."
                      : "Upload a PDF with this category to populate this section."}
                </p>
              </div>
            </div>
          )}

          {!isLoading && !isError && pdfs.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {pdfs.map((pdf, i) => (
                <PDFCard key={pdf.id} pdf={pdf} isAdmin={isAdmin} index={i} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
