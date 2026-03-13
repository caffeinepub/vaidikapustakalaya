import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Calendar, ExternalLink, FileText, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import React, { useState } from "react";
import { toast } from "sonner";
import type { PDF } from "../backend.d";
import { useDeletePDF } from "../hooks/useQueries";

interface PDFCardProps {
  pdf: PDF;
  isAdmin: boolean;
  index: number;
}

export default function PDFCard({ pdf, isAdmin, index }: PDFCardProps) {
  const deletePDF = useDeletePDF();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const uploadDate = new Date(Number(pdf.uploadDate / 1_000_000n));
  const formattedDate = uploadDate.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const handleOpen = () => {
    const url = pdf.blob.getDirectURL();
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleDelete = async () => {
    try {
      await deletePDF.mutateAsync(pdf.id);
      toast.success(`"${pdf.title}" removed from the library.`);
    } catch {
      toast.error("Failed to delete PDF. Please try again.");
    }
    setDeleteOpen(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4, ease: "easeOut" }}
      data-ocid={`pdf.item.${index + 1}`}
    >
      <Card className="h-full flex flex-col manuscript-border bg-card hover:shadow-ink transition-shadow duration-300">
        <div className="h-1 rounded-t-lg gold-shimmer" />
        <CardHeader className="pb-3">
          <div className="flex items-start gap-3">
            <div className="mt-1 p-2 rounded bg-primary/10 text-primary shrink-0">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <CardTitle className="font-display text-base leading-snug line-clamp-2 text-foreground">
                {pdf.title}
              </CardTitle>
              {pdf.category && (
                <Badge
                  variant="outline"
                  className="mt-1.5 text-xs font-body text-muted-foreground border-border/60"
                >
                  {pdf.category}
                </Badge>
              )}
              <div className="flex items-center gap-1.5 mt-1.5">
                <Calendar className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  {formattedDate}
                </span>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 pb-3">
          {pdf.description && (
            <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
              {pdf.description}
            </p>
          )}
        </CardContent>

        <CardFooter className="pt-0 flex items-center gap-2">
          <Button
            size="sm"
            className="flex-1 font-body"
            onClick={handleOpen}
            data-ocid={`pdf.open.button.${index + 1}`}
          >
            <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
            Open PDF
          </Button>

          {isAdmin && (
            <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
              <AlertDialogTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30"
                  data-ocid={`pdf.delete_button.${index + 1}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent data-ocid="pdf.delete.dialog">
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-display">
                    Remove from Library?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently remove{" "}
                    <strong>&ldquo;{pdf.title}&rdquo;</strong> from the library.
                    This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel data-ocid="pdf.delete.cancel_button">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDelete}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    data-ocid="pdf.delete.confirm_button"
                  >
                    Remove
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </CardFooter>
      </Card>
    </motion.div>
  );
}
