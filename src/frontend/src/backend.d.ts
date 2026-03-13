import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Time = bigint;
export interface PDF {
    id: string;
    title: string;
    blob: ExternalBlob;
    description: string;
    category: string;
    uploader: Principal;
    uploadDate: Time;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deletePDF(id: string): Promise<void>;
    getCallerUserRole(): Promise<UserRole>;
    getPDF(id: string): Promise<PDF>;
    getPDFBlob(id: string): Promise<ExternalBlob>;
    isCallerAdmin(): Promise<boolean>;
    listCategories(): Promise<Array<string>>;
    listPDFs(): Promise<Array<PDF>>;
    listPDFsByCategory(category: string): Promise<Array<PDF>>;
    listPDFsByUploadDate(): Promise<Array<PDF>>;
    searchPDFsByTitle(searchTerm: string): Promise<Array<PDF>>;
    uploadPDF(id: string, title: string, description: string, blob: ExternalBlob, category: string): Promise<void>;
}
