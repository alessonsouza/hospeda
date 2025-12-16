import { writeFile, unlink, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export async function ensureUploadDir() {
  if (!existsSync(UPLOAD_DIR)) {
    await mkdir(UPLOAD_DIR, { recursive: true });
  }
}

export async function saveFile(file: File): Promise<string> {
  await ensureUploadDir();

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // Generate unique filename
  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 8);
  const ext = path.extname(file.name) || ".jpg";
  const filename = `${timestamp}-${randomStr}${ext}`;

  const filepath = path.join(UPLOAD_DIR, filename);
  await writeFile(filepath, buffer);

  // Return the public URL
  return `/uploads/${filename}`;
}

export async function deleteFile(url: string): Promise<void> {
  // Extract filename from URL
  const filename = url.replace("/uploads/", "");
  const filepath = path.join(UPLOAD_DIR, filename);

  try {
    if (existsSync(filepath)) {
      await unlink(filepath);
    }
  } catch (error) {
    console.error("Error deleting file:", error);
  }
}

export function getAcceptedImageTypes(): string[] {
  return ["image/jpeg", "image/png", "image/webp", "image/gif"];
}

export function isValidImageType(type: string): boolean {
  return getAcceptedImageTypes().includes(type);
}

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
