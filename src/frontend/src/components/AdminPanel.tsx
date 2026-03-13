import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle2,
  FileText,
  Loader2,
  ShieldCheck,
  Upload,
  UserCog,
} from "lucide-react";
import type React from "react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { UserRole } from "../backend.d";
import { useAssignRole, useUploadPDF } from "../hooks/useQueries";

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function AdminPanel() {
  // Role assignment
  const [principal, setPrincipal] = useState("");
  const [role, setRole] = useState<UserRole>(UserRole.user);
  const assignRole = useAssignRole();

  // PDF upload
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadPDF = useUploadPDF();

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!principal.trim()) return;
    try {
      await assignRole.mutateAsync({ principal: principal.trim(), role });
      toast.success("Role assigned successfully.");
      setPrincipal("");
    } catch (err: any) {
      toast.error(err?.message ?? "Failed to assign role.");
    }
  };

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

  const handleUpload = async (e: React.FormEvent) => {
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

  const isUploading = uploadPDF.isPending;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="mb-8">
        <h2 className="font-display text-3xl text-foreground">Admin Panel</h2>
        <p className="text-muted-foreground mt-1 font-body">
          Upload PDFs and manage library access.
        </p>
      </div>

      {/* Upload PDF */}
      <Card className="manuscript-border">
        <div className="h-1 rounded-t-lg gold-shimmer" />
        <CardHeader>
          <CardTitle className="font-display flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload PDF
          </CardTitle>
          <CardDescription className="font-body">
            Add a new text to the library.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpload} className="space-y-5">
            <label
              htmlFor="pdf-file-input"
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
                id="pdf-file-input"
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
                placeholder="Brief description of the text…"
                rows={3}
                className="font-body resize-none"
                data-ocid="upload.textarea"
              />
            </div>

            {isUploading && (
              <div className="space-y-2" data-ocid="upload.loading_state">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Uploading…</span>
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
              disabled={
                !file || !title.trim() || !category.trim() || isUploading
              }
              className="w-full font-body"
              data-ocid="upload.submit_button"
            >
              {isUploading ? (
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

      {/* Assign Role */}
      <Card className="manuscript-border">
        <div className="h-1 rounded-t-lg gold-shimmer" />
        <CardHeader>
          <CardTitle className="font-display flex items-center gap-2">
            <UserCog className="h-5 w-5" />
            Assign Role
          </CardTitle>
          <CardDescription className="font-body">
            Grant or revoke library administrator access.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAssign} className="space-y-4">
            <div className="space-y-2">
              <Label
                htmlFor="admin-principal"
                className="font-body font-medium"
              >
                User Principal ID
              </Label>
              <Input
                id="admin-principal"
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
                placeholder="aaaaa-bbbbb-ccccc-ddddd-eee"
                className="font-body font-mono text-sm"
                data-ocid="admin.input"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-body font-medium">Role</Label>
              <Select
                value={role}
                onValueChange={(v) => setRole(v as UserRole)}
              >
                <SelectTrigger className="font-body" data-ocid="admin.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={UserRole.admin}>
                    <span className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4" /> Admin
                    </span>
                  </SelectItem>
                  <SelectItem value={UserRole.user}>User</SelectItem>
                  <SelectItem value={UserRole.guest}>Guest</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {assignRole.isError && (
              <p
                className="text-sm text-destructive"
                data-ocid="admin.error_state"
              >
                Failed to assign role. Please verify the principal ID.
              </p>
            )}
            {assignRole.isSuccess && (
              <p
                className="text-sm text-green-700"
                data-ocid="admin.success_state"
              >
                Role assigned successfully.
              </p>
            )}

            <Button
              type="submit"
              disabled={!principal.trim() || assignRole.isPending}
              className="font-body"
              data-ocid="admin.submit_button"
            >
              {assignRole.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Assigning…
                </>
              ) : (
                "Assign Role"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
