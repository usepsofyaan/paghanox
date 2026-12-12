import * as ImagePicker from "expo-image-picker";
import type { ImagePickerAsset } from "expo-image-picker";

const DRIVER_DOCUMENTS_API_URL =
  "https://little-cloud-2586.paghanoxgojper.workers.dev/driver-documents/upload";
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const SUPPORTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export type DriverDocumentType = "selfie" | "sim" | "stnk";

export interface DriverDocumentUploadResult {
  fileId: string;
  documentType: DriverDocumentType;
  mimeType: string;
  size?: string;
}

function getImageMimeType(asset: ImagePickerAsset): string | null {
  const mimeType = asset.mimeType?.toLowerCase();
  if (mimeType && SUPPORTED_IMAGE_TYPES.includes(mimeType)) {
    return mimeType;
  }

  const filename = asset.fileName || asset.uri.split(/[?#]/)[0];
  const extension = filename.split(".").pop()?.toLowerCase();
  if (extension === "jpg" || extension === "jpeg") return "image/jpeg";
  if (extension === "png") return "image/png";
  if (extension === "webp") return "image/webp";
  return null;
}

export function validateDriverDocumentImage(asset: ImagePickerAsset): void {
  if (asset.fileSize && asset.fileSize > MAX_FILE_SIZE) {
    throw new Error("Ukuran foto maksimal 5 MB.");
  }
  if (!getImageMimeType(asset)) {
    throw new Error("Gunakan foto berformat JPG, PNG, atau WebP.");
  }
}

export async function pickDriverDocumentFromGallery(): Promise<ImagePickerAsset | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (permission.status !== "granted") {
    throw new Error("Izin akses galeri diperlukan untuk memilih foto dokumen.");
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: false,
    quality: 0.8,
  });

  return result.canceled ? null : result.assets[0] ?? null;
}

export async function takeDriverDocumentPhoto(): Promise<ImagePickerAsset | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (permission.status !== "granted") {
    throw new Error("Izin akses kamera diperlukan untuk mengambil foto dokumen.");
  }

  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: false,
    quality: 0.8,
  });

  return result.canceled ? null : result.assets[0] ?? null;
}

export async function uploadDriverDocument(
  asset: ImagePickerAsset,
  documentType: DriverDocumentType,
  idToken: string,
): Promise<DriverDocumentUploadResult> {
  validateDriverDocumentImage(asset);

  const mimeType = getImageMimeType(asset);
  if (!mimeType) {
    throw new Error("Gunakan foto berformat JPG, PNG, atau WebP.");
  }

  const fileName = asset.fileName || `${documentType}.${mimeType.split("/")[1]}`;
  const formData = new FormData();
  formData.append("documentType", documentType);
  formData.append(
    "file",
    {
      uri: asset.uri,
      name: fileName,
      type: mimeType,
    } as unknown as Blob,
  );

  const response = await fetch(DRIVER_DOCUMENTS_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
    body: formData,
  });

  let result: {
    fileId?: unknown;
    documentType?: unknown;
    mimeType?: unknown;
    size?: unknown;
    error?: unknown;
  };
  try {
    result = await response.json();
  } catch {
    throw new Error("Worker mengembalikan respons yang tidak dapat dibaca.");
  }

  if (!response.ok) {
    throw new Error(
      typeof result.error === "string" ? result.error : "Gagal mengunggah dokumen.",
    );
  }
  if (
    typeof result.fileId !== "string" ||
    typeof result.documentType !== "string" ||
    result.documentType !== documentType ||
    typeof result.mimeType !== "string"
  ) {
    throw new Error("Respons Worker tidak memuat data file yang diperlukan.");
  }

  return {
    fileId: result.fileId,
    documentType,
    mimeType: result.mimeType,
    size: typeof result.size === "string" ? result.size : undefined,
  };
}
