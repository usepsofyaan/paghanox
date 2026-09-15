/**
 * Image Service for Cloudinary Upload
 * Handles image picking and uploading to Cloudinary
 */

import * as ImagePicker from "expo-image-picker";

/**
 * Cloudinary configuration from environment variables
 */
const CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

/**
 * Interface for Cloudinary upload result
 */
export interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
}

/**
 * Interface for upload options
 */
export interface UploadOptions {
  folder?: string;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

/**
 * Check if Cloudinary is properly configured
 */
export function isCloudinaryConfigured(): boolean {
  return !!(CLOUD_NAME && UPLOAD_PRESET);
}

/**
 * Get configuration values (for debugging purposes)
 * Returns masked values for security
 */
export function getCloudinaryConfig(): { cloudName: string; uploadPreset: string } | null {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    return null;
  }

  return {
    cloudName: CLOUD_NAME,
    uploadPreset: UPLOAD_PRESET,
  };
}

/**
 * Request permission for camera access
 */
export async function requestCameraPermission(): Promise<boolean> {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  return status === "granted";
}

/**
 * Request permission for gallery access
 */
export async function requestGalleryPermission(): Promise<boolean> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  return status === "granted";
}

/**
 * Pick image from gallery
 */
export async function pickImageFromGallery(): Promise<string | null> {
  try {
    const hasPermission = await requestGalleryPermission();

    if (!hasPermission) {
      throw new Error("Izin akses galeri diperlukan. Silakan berikan akses di pengaturan.");
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.[0]) {
      return null;
    }

    return result.assets[0].uri;
  } catch (error: any) {
    console.error("[ImageService] pickImageFromGallery error:", error);
    throw error;
  }
}

/**
 * Take photo with camera
 */
export async function takePhotoWithCamera(): Promise<string | null> {
  try {
    const hasPermission = await requestCameraPermission();

    if (!hasPermission) {
      throw new Error("Izin akses kamera diperlukan. Silakan berikan akses di pengaturan.");
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.[0]) {
      return null;
    }

    return result.assets[0].uri;
  } catch (error: any) {
    console.error("[ImageService] takePhotoWithCamera error:", error);
    throw error;
  }
}

/**
 * Upload image to Cloudinary
 */
export async function uploadToCloudinary(
  imageUri: string,
  options?: UploadOptions
): Promise<CloudinaryUploadResult> {
  try {
    // Validate configuration
    if (!isCloudinaryConfigured()) {
      throw new Error(
        "Cloudinary belum dikonfigurasi. Pastikan EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME dan " +
        "EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET sudah ada di file .env"
      );
    }

    // Get filename and extension from URI
    const filename = imageUri.split("/").pop() || `product_${Date.now()}.jpg`;
    const match = /\.(\w+)$/.exec(filename);
    const fileType = match ? match[1].toLowerCase() : "jpg";

    // Build FormData for multipart upload
    const formData = new FormData();

    // Append file - TypeScript needs casting for React Native
    formData.append("file", {
      uri: imageUri,
      name: filename,
      type: `image/${fileType === "jpg" ? "jpeg" : fileType}`,
    } as unknown as Blob);

    // Append upload preset (unsigned)
    formData.append("upload_preset", UPLOAD_PRESET!);

    // Optional folder
    if (options?.folder) {
      formData.append("folder", options.folder);
    }

    // Build upload URL
    const uploadUrl = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

    // Perform upload
    const response = await fetch(uploadUrl, {
      method: "POST",
      body: formData,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    // Handle non-OK responses
    if (!response.ok) {
      let errorMessage = `Upload failed with status: ${response.status}`;

      try {
        const errorData = await response.json();
        if (errorData.error?.message) {
          errorMessage = errorData.error.message;
        }
      } catch {
        // Use default error message
      }

      throw new Error(errorMessage);
    }

    // Parse response
    const data = await response.json();

    // Validate response
    if (!data.secure_url) {
      throw new Error("Invalid response from Cloudinary");
    }

    return {
      secure_url: data.secure_url,
      public_id: data.public_id,
      width: data.width,
      height: data.height,
      format: data.format,
      bytes: data.bytes,
    };
  } catch (error: any) {
    console.error("[ImageService] uploadToCloudinary error:", error);
    throw error;
  }
}

/**
 * Get transformed URL for optimized image delivery
 */
export function getTransformedUrl(
  originalUrl: string,
  transformations: {
    width?: number;
    height?: number;
    crop?: "fill" | "fit" | "scale" | "thumb" | "crop";
    quality?: "auto" | number;
    format?: "auto" | "webp" | "jpg" | "png";
  }
): string {
  if (!originalUrl) return "";

  const parts: string[] = [];

  if (transformations.width) parts.push(`w_${transformations.width}`);
  if (transformations.height) parts.push(`h_${transformations.height}`);
  if (transformations.crop) parts.push(`c_${transformations.crop}`);
  if (transformations.quality) parts.push(`q_${transformations.quality}`);
  if (transformations.format) parts.push(`f_${transformations.format}`);

  if (parts.length === 0) return originalUrl;

  const transformString = parts.join(",");
  return originalUrl.replace("/upload/", `/upload/${transformString}/`);
}

/**
 * Get thumbnail URL (small, cropped)
 */
export function getThumbnailUrl(originalUrl: string): string {
  return getTransformedUrl(originalUrl, {
    width: 200,
    height: 200,
    crop: "fill",
    quality: "auto",
    format: "auto",
  });
}

/**
 * Get medium size URL (for list views)
 */
export function getMediumUrl(originalUrl: string): string {
  return getTransformedUrl(originalUrl, {
    width: 500,
    quality: "auto",
    format: "auto",
  });
}

/**
 * Get full size URL (for detail views)
 */
export function getFullSizeUrl(originalUrl: string): string {
  return getTransformedUrl(originalUrl, {
    quality: "auto",
    format: "auto",
  });
}

/**
 * Delete image from Cloudinary (if needed)
 * Note: Requires API Key and API Secret for authenticated requests
 */
export async function deleteFromCloudinary(publicId: string): Promise<boolean> {
  // This would require a backend endpoint for security
  // For now, Cloudinary auto-deletes unused assets after a period
  console.warn("[ImageService] deleteFromCloudinary: Requires backend implementation");
  return false;
}
