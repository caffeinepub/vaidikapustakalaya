import { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalBlob, UserRole } from "../backend";
import type { PDF } from "../backend.d";
import { useActor } from "./useActor";

export function useListPDFs() {
  const { actor, isFetching } = useActor();
  return useQuery<PDF[]>({
    queryKey: ["pdfs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listPDFsByUploadDate();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSearchPDFs(searchTerm: string) {
  const { actor, isFetching } = useActor();
  return useQuery<PDF[]>({
    queryKey: ["pdfs", "search", searchTerm],
    queryFn: async () => {
      if (!actor) return [];
      if (!searchTerm.trim()) return actor.listPDFsByUploadDate();
      return actor.searchPDFsByTitle(searchTerm);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListCategories() {
  const { actor, isFetching } = useActor();
  return useQuery<string[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listCategories();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListPDFsByCategory(category: string) {
  const { actor, isFetching } = useActor();
  return useQuery<PDF[]>({
    queryKey: ["pdfs", "category", category],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listPDFsByCategory(category);
    },
    enabled: !!actor && !isFetching && !!category,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCallerUserRole() {
  const { actor, isFetching } = useActor();
  return useQuery<UserRole>({
    queryKey: ["callerRole"],
    queryFn: async () => {
      if (!actor) return UserRole.guest;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUploadPDF() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      title,
      description,
      category,
      file,
      onProgress,
    }: {
      id: string;
      title: string;
      description: string;
      category: string;
      file: File;
      onProgress: (pct: number) => void;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      const bytes = new Uint8Array(await file.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress(onProgress);
      await actor.uploadPDF(id, title, description, blob, category);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pdfs"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export function useDeletePDF() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not authenticated");
      await actor.deletePDF(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pdfs"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export function useAssignRole() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      principal,
      role,
    }: { principal: string; role: UserRole }) => {
      if (!actor) throw new Error("Not authenticated");
      const p = Principal.fromText(principal);
      await actor.assignCallerUserRole(p, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["isAdmin"] });
    },
  });
}
