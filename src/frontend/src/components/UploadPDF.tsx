import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, FileText, Loader2, Upload } from "lucide-react";
import type React from "react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { useUploadPDF } from "../hooks/useQueries";

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function UploadPDF() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const fileInputId = "pdf-file-input";
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadPDF = useUploadPDF();

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    if (picked) {
      setFile(picked);
      if (!title) setTitle(picked.name.replace(/\.pdf$/i, ""));
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (dropped && dropped.type === "application/pdf") {
      setFile(dropped);
      if (!title) setTitle(dropped.name.replace(/\.pdf$/i, ""));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim() || !category.trim()) return;

    setProgress(0);
    setDone(false);

    try {
      await uploadPDF.mutateAsync({
        id: generateId(),
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        file,
        onProgress: (pct) => setProgress(pct),
      });
      setDone(true);
      toast.success(`"${title}" added to the library!`);
      setTitle("");
      setDescription("");
      setCategory("");
      setFile(null);
      setProgress(0);
      if (fileRef.current) fileRef.current.value = "";
      setTimeout(() => setDone(false), 3000);
    } catch {
      toast.error("Upload failed. Please try again.");
    }
  };

  const isPending = uploadPDF.isPending;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h2 className="font-display text-3xl text-foreground">
          Add to the Library
        </h2>
        <p className="text-muted-foreground mt-1 font-body">
          Upload a PDF to the collection.
        </p>
      </div>

      <Card className="manuscript-border">
        <div className="h-1 rounded-t-lg gold-shimmer" />
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* File drop zone */}
            <label
              htmlFor={fileInputId}
              className={`block border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
                file
                  ? "border-primary/50 bg-primary/5"
                  : "border-border hover:border-primary/40 hover:bg-muted/50"
              }`}
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              data-ocid="upload.dropzone"
            >
              <input
                ref={fileRef}
                id={fileInputId}
                type="file"
                accept="application/pdf"
                className="sr-only"
                onChange={handleFilePick}
                data-ocid="upload.upload_button"
              />
              {file ? (
                <div className="flex flex-col items-center gap-2">
                  <FileText className="h-10 w-10 text-primary" />
                  <p className="font-medium text-foreground">{file.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Upload className="h-10 w-10" />
                  <p className="font-medium">Drop your PDF here</p>
                  <p className="text-sm">or click to browse files</p>
                </div>
              )}
            </label>

            <div className="space-y-2">
              <Label htmlFor="pdf-title" className="font-body font-medium">
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="pdf-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Rigveda Samhita"
                required
                className="font-body"
                data-ocid="upload.input"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pdf-category" className="font-body font-medium">
                Category <span className="text-destructive">*</span>
              </Label>
              <Input
                id="pdf-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Vedas, Upanishads, Puranas"
                required
                className="font-body"
                data-ocid="upload.category.input"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="pdf-description"
                className="font-body font-medium"
              >
                Description
              </Label>
              <Textarea
                id="pdf-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of the text, its origin, or contents…"
                rows={3}
                className="font-body resize-none"
                data-ocid="upload.textarea"
              />
            </div>

            {isPending && (
              <div className="space-y-2" data-ocid="upload.loading_state">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    Uploading to library…
                  </span>
                  <span className="font-medium">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            )}

            {done && (
              <div
                className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-lg p-3"
                data-ocid="upload.success_state"
              >
                <CheckCircle2 className="h-4 w-4" />
                Successfully added to the library.
              </div>
            )}

            <Button
              type="submit"
              disabled={!file || !title.trim() || !category.trim() || isPending}
              className="w-full font-body"
              data-ocid="upload.submit_button"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Uploading…
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Add to Library
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
