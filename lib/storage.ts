import crypto from "crypto";
import { mkdir, readFile, unlink, writeFile } from "fs/promises";
import path from "path";

export type StoredFile = { provider: string; key: string; size: number; checksum: string; publicUrl?: string };

interface StorageAdapter {
  put(companyId: string, folder: string, filename: string, data: Buffer): Promise<StoredFile>;
  get(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
}

class LocalStorage implements StorageAdapter {
  private root = path.join(process.cwd(), "public", "uploads");
  async put(companyId: string, folder: string, filename: string, data: Buffer) {
    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const key = `${companyId}/${folder}/${Date.now()}-${crypto.randomBytes(6).toString("hex")}-${safeName}`;
    const target = path.join(this.root, ...key.split("/"));
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, data);
    return { provider: "local", key, size: data.length, checksum: crypto.createHash("sha256").update(data).digest("hex"), publicUrl: `/uploads/${key}` };
  }
  get(key: string) { return readFile(path.join(this.root, ...key.split("/"))); }
  async delete(key: string) { await unlink(path.join(this.root, ...key.split("/"))).catch(() => undefined); }
}

class S3Storage implements StorageAdapter {
  private unavailable(): never {
    throw new Error("S3_STORAGE_NOT_CONFIGURED");
  }
  async put(): Promise<StoredFile> { return this.unavailable(); }
  async get(): Promise<Buffer> { return this.unavailable(); }
  async delete(): Promise<void> { return this.unavailable(); }
}

export const storage: StorageAdapter = process.env.STORAGE_PROVIDER === "s3" ? new S3Storage() : new LocalStorage();
