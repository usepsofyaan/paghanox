# Image Upload Flow - Technical Documentation

## Document Info

| Field | Value |
|-------|-------|
| Version | 1.0.0 |
| Last Updated | 2024 |
| Project | Paghanox |
| Author | Development Team |

---

## 1. Overview

Dokumen ini menjelaskan alur teknis sistem upload gambar produk menggunakan Cloudinary pada aplikasi Paghanox. Sistem ini memungkinkan seller untuk mengupload gambar produk melalui kamera atau galeri perangkat mobile.

### 1.1 Tujuan

- Mendokumentasikan alur upload gambar dari client ke Cloudinary
- Menjelaskan konfigurasi dan dependencies yang digunakan
- Memberikan panduan troubleshooting untuk error yang mungkin terjadi

### 1.2 Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend Mobile | React Native (Expo SDK 54) |
| Image Picker | expo-image-picker |
| Image Storage | Cloudinary (Unsigned Upload) |
| Database | Firebase Realtime Database |
| State Management | React useState |

---

## 2. Architecture

### 2.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         IMAGE UPLOAD FLOW                                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│   ┌──────────────┐         ┌──────────────────┐      ┌──────────────┐ │
│   │   Mobile     │         │    Cloudinary     │      │   Firebase   │ │
│   │     App      │         │      Cloud        │      │    RTDB      │ │
│   └──────┬───────┘         └────────┬─────────┘      └──────┬───────┘ │
│          │                          │                        │         │
│          │ 1. User picks image       │                        │         │
│          │    (Camera/Galeri)       │                        │         │
│          ▼                          │                        │         │
│   ┌─────────────────────────────────┴────────────────────────┐         │
│   │                    expo-image-picker                      │         │
│   │                    (Local URI returned)                    │         │
│   └─────────────────────────────────┬────────────────────────┘         │
│                                    │                                  │
│                                    │ 2. Upload via fetch POST          │
│                                    │    (multipart/form-data)          │
│                                    ▼                                  │
│   ┌─────────────────────────────────────────────────────────────────┐ │
│   │                     Cloudinary API                               │ │
│   │   Endpoint: https://api.cloudinary.com/v1_1/{cloud}/image/upload │ │
│   │   Method: POST (Unsigned - no signature required)               │ │
│   │   Returns: { secure_url, public_id, width, height, ... }       │ │
│   └─────────────────────────────────────────────────────────────────┘ │
│                                    │                                  │
│                                    │ 3. Store secure_url to Firebase   │
│                                    ▼                                  │
│   ┌─────────────────────────────────────────────────────────────────┐ │
│   │                     Firebase Realtime Database                    │ │
│   │   Path: /products/{productId}                                   │ │
│   │   Field: image (Cloudinary URL)                                 │ │
│   └─────────────────────────────────────────────────────────────────┘ │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Component Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     COMPONENT DEPENDENCIES                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                     add-products.tsx                     │   │
│  │                         (Screen)                          │   │
│  │  ┌─────────────────────────────────────────────────────┐│   │
│  │  │  States:                                           ││   │
│  │  │  - image: string (Cloudinary URL)                  ││   │
│  │  │  - imageUri: string (Local preview URI)           ││   │
│  │  │  - uploadingImage: boolean                        ││   │
│  │  └─────────────────────────────────────────────────────┘│   │
│  │                         │                                │   │
│  │                         │ uses                           │   │
│  │                         ▼                                │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              │                                  │
│                              │ imports                          │
│                              ▼                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   imageService.ts                        │   │
│  │                 (lib/services/)                          │   │
│  │  ┌─────────────────────────────────────────────────────┐│   │
│  │  │  Functions:                                        ││   │
│  │  │  - pickImageFromGallery()                        ││   │
│  │  │  - takePhotoWithCamera()                         ││   │
│  │  │  - uploadToCloudinary()                          ││   │
│  │  │  - isCloudinaryConfigured()                      ││   │
│  │  └─────────────────────────────────────────────────────┘│   │
│  └─────────────────────────────────────────────────────────┘   │
│                              │                                  │
│                              │ uses                             │
│                              ▼                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   expo-image-picker                      │   │
│  │                   (Native Module)                       │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. File Structure

```
paghanox/
├── app/
│   └── seller/
│       └── add-products.tsx          ← Screen dengan UI upload
│
├── lib/
│   ├── firebase.ts                  ← Firebase configuration
│   └── services/
│       └── imageService.ts          ← Cloudinary upload functions
│
├── documents/
│   └── IMAGE_UPLOAD_FLOW.md         ← Dokumentasi ini
│
├── .env                             ← Environment variables
│
└── app.json                         ← Expo configuration (permissions)
```

---

## 4. Configuration

### 4.1 Environment Variables (.env)

```bash
# Cloudinary Configuration
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=okcpkrvo
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=paghanox_products
```

### 4.2 Android Permissions (app.json)

```json
{
  "android": {
    "permissions": [
      "android.permission.ACCESS_FINE_LOCATION",
      "android.permission.ACCESS_COARSE_LOCATION",
      "android.permission.CAMERA",
      "android.permission.READ_EXTERNAL_STORAGE",
      "android.permission.READ_MEDIA_IMAGES"
    ]
  }
}
```

### 4.3 Cloudinary Upload Preset Configuration

| Setting | Value | Description |
|---------|-------|-------------|
| Name | `paghanox_products` | Unique identifier untuk preset |
| Signing Mode | Unsigned | No signature required |
| Folder | `paghanox_products` | Storage folder di Cloudinary |
| Resource Type | Image | Only image uploads |
| Allowed Formats | jpg, jpeg, png, webp | Supported formats |
| Max File Size | 5 MB | Size limit per upload |

---

## 5. Image Upload Flow

### 5.1 Complete Flow Sequence

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         USER FLOW SEQUENCE                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  1. USER ACTION                                                         │
│     ┌─────────────────────────────────────────────────────────────────┐ │
│     │  User tap "Tap untuk pilih gambar" (imagePickerBtn)              │ │
│     └─────────────────────────────────────────────────────────────────┘ │
│                                    │                                    │
│                                    ▼                                    │
│  2. SHOW OPTIONS ALERT                                                   │
│     ┌─────────────────────────────────────────────────────────────────┐ │
│     │  Alert.alert("Pilih Gambar", "Pilih sumber gambar produk", [   │ │
│     │    { text: "Kamera", onPress: handleTakePhoto },              │ │
│     │    { text: "Galeri", onPress: handlePickImage },              │ │
│     │    { text: "Batal", style: "cancel" },                        │ │
│     │  ])                                                            │ │
│     └─────────────────────────────────────────────────────────────────┘ │
│                                    │                                    │
│                         ┌──────────┴──────────┐                        │
│                         ▼                       ▼                        │
│                    Kamera                    Galeri                       │
│                         │                       │                        │
│                         ▼                       ▼                        │
│  3. OPEN IMAGE PICKER                                                  │
│     ┌─────────────────────────────────────────────────────────────────┐ │
│     │  expo-image-picker opens native picker                         │ │
│     │  - Camera: launchCameraAsync()                                 │ │
│     │  - Gallery: launchImageLibraryAsync()                         │ │
│     └─────────────────────────────────────────────────────────────────┘ │
│                                    │                                    │
│                                    ▼                                    │
│  4. USER SELECT IMAGE                                                   │
│     ┌─────────────────────────────────────────────────────────────────┐ │
│     │  Returns: { assets: [{ uri: "file://..." }] }                  │ │
│     │  Local URI: "file:///data/user/0/.../cache/xxx.jpg"            │ │
│     └─────────────────────────────────────────────────────────────────┘ │
│                                    │                                    │
│                                    ▼                                    │
│  5. UPDATE LOCAL STATE                                                   │
│     ┌─────────────────────────────────────────────────────────────────┐ │
│     │  setImageUri(uri)  // For preview display                     │ │
│     │  setUploadingImage(true)  // Show loading indicator             │ │
│     └─────────────────────────────────────────────────────────────────┘ │
│                                    │                                    │
│                                    ▼                                    │
│  6. UPLOAD TO CLOUDINARY                                               │
│     ┌─────────────────────────────────────────────────────────────────┐ │
│     │  POST https://api.cloudinary.com/v1_1/okcpkrvo/image/upload    │ │
│     │  Content-Type: multipart/form-data                            │ │
│     │  Body: {                                                       │ │
│     │    file: { uri, name, type },                                  │ │
│     │    upload_preset: "paghanox_products"                          │ │
│     │  }                                                             │ │
│     └─────────────────────────────────────────────────────────────────┘ │
│                                    │                                    │
│                                    ▼                                    │
│  7. CLOUDINARY RESPONSE                                                │
│     ┌─────────────────────────────────────────────────────────────────┐ │
│     │  {                                                            │ │
│     │    secure_url: "https://res.cloudinary.com/...",              │ │
│     │    public_id: "paghanox_products/abc123",                     │ │
│     │    width: 1920,                                              │ │
│     │    height: 1080,                                             │ │
│     │    format: "jpg",                                            │ │
│     │    bytes: 204800                                             │ │
│     │  }                                                            │ │
│     └─────────────────────────────────────────────────────────────────┘ │
│                                    │                                    │
│                                    ▼                                    │
│  8. UPDATE STATE & SUCCESS                                             │
│     ┌─────────────────────────────────────────────────────────────────┐ │
│     │  setImage(result.secure_url)  // Store Cloudinary URL          │ │
│     │  setUploadingImage(false)     // Hide loading                 │ │
│     │  Alert.alert("Sukses", "Gambar berhasil diupload!")           │ │
│     └─────────────────────────────────────────────────────────────────┘ │
│                                    │                                    │
│                                    ▼                                    │
│  9. USER SUBMITS PRODUCT                                               │
│     ┌─────────────────────────────────────────────────────────────────┐ │
│     │  Product data saved to Firebase:                               │ │
│     │  /products/{productId} = {                                     │ │
│     │    name, price, image: secure_url, sellerId, ...               │ │
│     │  }                                                            │ │
│     └─────────────────────────────────────────────────────────────────┘ │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### 5.2 API Request/Response

#### Request

```javascript
// Method: POST
// URL: https://api.cloudinary.com/v1_1/{cloud_name}/image/upload
// Content-Type: multipart/form-data

const formData = new FormData();
formData.append("file", {
  uri: "file:///data/user/0/.../cache/xxx.jpg",
  name: "xxx.jpg",
  type: "image/jpeg",
});
formData.append("upload_preset", "paghanox_products");
```

#### Response (Success)

```json
{
  "asset_id": "abc123...",
  "public_id": "paghanox_products/def456",
  "version": 1234567890,
  "version_id": "v1",
  "signature": "abc123...",
  "width": 1920,
  "height": 1080,
  "format": "jpg",
  "resource_type": "image",
  "created_at": "2024-01-01T00:00:00Z",
  "tags": [],
  "bytes": 204800,
  "type": "upload",
  "placeholder": false,
  "url": "http://...",
  "secure_url": "https://res.cloudinary.com/.../image/upload/v1/...",
  "folder": "paghanox_products",
  "original_filename": "xxx",
  "original_extension": "jpg"
}
```

#### Response (Error)

```json
{
  "error": {
    "message": "upload preset not found"
  }
}
```

---

## 6. Code Reference

### 6.1 Image Service (lib/services/imageService.ts)

```typescript
// Key functions untuk upload:

/**
 * Pick image from gallery
 * Returns: Local URI string or null
 */
export async function pickImageFromGallery(): Promise<string | null>

/**
 * Take photo with camera
 * Returns: Local URI string or null
 */
export async function takePhotoWithCamera(): Promise<string | null>

/**
 * Upload image to Cloudinary
 * Returns: CloudinaryUploadResult with secure_url
 */
export async function uploadToCloudinary(
  imageUri: string,
  options?: UploadOptions
): Promise<CloudinaryUploadResult>

/**
 * Check if Cloudinary is configured
 */
export function isCloudinaryConfigured(): boolean
```

### 6.2 Add Products Screen (app/seller/add-products.tsx)

```typescript
// State management
const [image, setImage] = useState("");        // Cloudinary URL
const [imageUri, setImageUri] = useState("");  // Local URI for preview
const [uploadingImage, setUploadingImage] = useState(false);

// Key functions
const showImagePickerOptions = () => { ... }
const handlePickImage = async () => { ... }
const handleTakePhoto = async () => { ... }
const uploadImage = async (uri: string) => { ... }
const handleRemoveImage = () => { ... }
const handleAddProduct = async () => { ... }
```

---

## 7. Error Handling

### 7.1 Error Types & Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| `upload preset not found` | Wrong preset name in .env | Check EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET matches Cloudinary dashboard |
| `Cloudinary belum dikonfigurasi` | Missing env vars | Verify .env has both Cloudinary variables |
| Permission denied | No camera/gallery access | Check android permissions in app.json |
| `createPermissionHook is not a function` | Native module not built | Run `npx expo prebuild --clean` |
| Upload timeout | Slow network | Implement retry logic |
| File too large | Exceeds 5MB | Show error, suggest smaller image |

### 7.2 Error Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                       ERROR HANDLING FLOW                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. Catch error during pick/upload                              │
│            │                                                    │
│            ▼                                                    │
│  2. Log error to console                                        │
│     console.error("[ImageService] error:", error)              │
│            │                                                    │
│            ▼                                                    │
│  3. Show user-friendly Alert                                    │
│     Alert.alert("Error", error.message || "Gagal memilih gambar")│
│            │                                                    │
│            ▼                                                    │
│  4. Reset loading state                                         │
│     setUploadingImage(false)                                     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 8. Security Considerations

### 8.1 Current Security Model (Unsigned Upload)

```
┌─────────────────────────────────────────────────────────────────┐
│                   UNSIGNED UPLOAD SECURITY                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ✅ PROTECTED BY:                                              │
│  ├── Upload preset name (not guessable)                         │
│  ├── File size limit (5MB)                                     │
│  ├── Format restriction (images only)                           │
│  ├── Folder isolation (paghanox_products/)                      │
│  └── Cloudinary auto-malware scanning                          │
│                                                                  │
│  ⚠️ RISKS:                                                    │
│  ├── Anyone can upload if they know preset name                 │
│  ├── No user authentication for uploads                         │
│  ├── No quota per user                                          │
│  └── No content moderation (automatic)                         │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 8.2 Mitigation Strategies

1. **Rate Limiting** (di-app)
   ```typescript
   const UPLOAD_COOLDOWN = 5000; // 5 detik antar upload
   ```

2. **Budget Alert** (di Cloudinary Dashboard)
   - Set alert when credits > 20/month

3. **Content Review** (di Firebase)
   ```typescript
   const productData = {
     image: secure_url,
     imageStatus: "pending_review", // Tambahkan review status
   };
   ```

### 8.3 Future Upgrade Path (Signed Upload)

```
┌─────────────────────────────────────────────────────────────────┐
│                   SIGNED UPLOAD (FUTURE)                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  When to upgrade:                                               │
│  ├── User base > 1000 active sellers                            │
│  ├── Monthly uploads > 500 images                              │
│  ├── Security incidents detected                                 │
│  └── Budget overrun occurs                                      │
│                                                                  │
│  Requirements:                                                  │
│  ├── Firebase Cloud Functions (backend)                         │
│  ├── Cloudinary API Secret (server-side)                        │
│  └── Signature generation logic                                 │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 9. Dependencies

### 9.1 Required Packages

| Package | Version | Purpose |
|---------|---------|---------|
| expo-image-picker | ^57.0.17 | Camera & gallery access |
| expo-image | ~3.0.11 | Optimized image display |
| react-native | 0.81.5 | Core framework |
| expo | ~54.0.36 | Expo SDK |

### 9.2 Permissions Required

| Permission | Android | Purpose |
|------------|---------|---------|
| CAMERA | android.permission.CAMERA | Take photos |
| READ_EXTERNAL_STORAGE | Android 12 and below | Access gallery |
| READ_MEDIA_IMAGES | Android 13+ | Access gallery |

---

## 10. Troubleshooting Guide

### 10.1 Common Issues

#### Issue 1: Permission Denied
```
Problem: Camera/Gallery permission not granted
Solution:
1. Check app.json permissions array
2. Run npx expo prebuild --clean
3. Check device Settings → Apps → Paghanox → Permissions
```

#### Issue 2: Upload Fails
```
Problem: Image upload returns error
Solution:
1. Verify .env Cloudinary variables
2. Check preset name matches Cloudinary dashboard
3. Verify internet connection
4. Check file size < 5MB
```

#### Issue 3: Native Module Error
```
Problem: createPermissionHook is not a function
Solution:
1. npm uninstall expo-image-picker
2. npx expo install expo-image-picker
3. npx expo prebuild --clean
4. npx expo run:android
```

### 10.2 Debug Checklist

```
┌─────────────────────────────────────────────────────────────────┐
│                    DEBUG CHECKLIST                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ⬜ Environment Variables                                        │
│     □ EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME exists                 │
│     □ EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET exists              │
│     □ No typos in values                                        │
│                                                                  │
│  ⬜ Cloudinary Dashboard                                         │
│     □ Upload preset "paghanox_products" exists                  │
│     □ Signing mode: Unsigned                                    │
│     □ Preset name matches .env value                            │
│                                                                  │
│  ⬜ Android Build                                                │
│     □ Permissions added in app.json                             │
│     □ npx expo prebuild --clean executed                        │
│     □ android/ folder regenerated                                │
│                                                                  │
│  ⬜ Runtime                                                      │
│     □ Permissions granted on device                              │
│     □ Internet connection available                              │
│     □ Image size < 5MB                                          │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 11. Future Improvements

### 11.1 Planned Enhancements

| Feature | Priority | Description |
|---------|----------|-------------|
| Image Compression | Medium | Compress images before upload |
| Multiple Images | Medium | Support multiple product images |
| Image Cropping UI | Low | Custom crop interface |
| Progress Bar | Medium | Show upload progress |
| Retry Logic | Medium | Auto-retry on failure |
| Offline Queue | Low | Queue uploads when offline |
| Signed Upload | High | Add backend authentication |

### 11.2 Image Optimization

Cloudinary provides URL-based transformations:

```typescript
// Thumbnail (200x200, cropped)
export function getThumbnailUrl(url: string) {
  return url.replace("/upload/", "/upload/w_200,h_200,c_fill,q_auto,f_auto/");
}

// Medium (500px width)
export function getMediumUrl(url: string) {
  return url.replace("/upload/", "/upload/w_500,q_auto,f_auto/");
}
```

---

## 12. Related Documents

| Document | Path | Description |
|----------|------|-------------|
| Firebase Setup | lib/firebase.ts | Firebase configuration |
| Product Data Schema | app/seller/add-products.tsx | Product data structure |
| Cloudinary Docs | cloudinary.com/docs | Official Cloudinary documentation |
| Expo Image Picker | docs.expo.dev | expo-image-picker documentation |

---

## Appendix A: Environment Variables Reference

```bash
# Firebase Configuration
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=
EXPO_PUBLIC_FIREBASE_DATABASE_URL=

# External Services
EXPO_PUBLIC_OPENCAGE_API_KEY=

# Cloudinary (Image Upload)
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=okcpkrvo
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=paghanox_products
```

---

## Appendix B: Cloudinary API Reference

### Upload Endpoint
```
POST https://api.cloudinary.com/v1_1/{cloud_name}/image/upload
```

### Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| file | File/Blob | Yes | Image file to upload |
| upload_preset | string | Yes | Unsigned upload preset name |
| folder | string | No | Folder path in Cloudinary |

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| secure_url | string | HTTPS URL for the uploaded image |
| public_id | string | Unique identifier for the asset |
| width | number | Image width in pixels |
| height | number | Image height in pixels |
| format | string | Image format (jpg, png, etc) |
| bytes | number | File size in bytes |

---

*Document Version: 1.0.0*
*Last Updated: September 2024*
