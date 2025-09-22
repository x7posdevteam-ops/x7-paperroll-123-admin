export const VALID_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
export const MAX_IMAGE_SIZE = 100 * 1024; // 100KB

// Para web
export function validateImageFile(file: File): string | null {
  if (!VALID_IMAGE_TYPES.includes(file.type)) {
    return 'Only JPG, JPEG, and PNG files are allowed.';
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return 'Image size must be less than 100KB.';
  }
  return null;
}

// For mobile (React Native)
// export async function validateImageUri(uri: string): Promise<string | null> {
//   try {
//     const ext = uri.split('.').pop()?.toLowerCase();
//     if (!['jpg', 'jpeg', 'png'].includes(ext || '')) {
//       return 'Only JPG, JPEG, and PNG files are allowed.';
//     }
//     const FileSystem = require('expo-file-system');
//     const fileInfo = await FileSystem.getInfoAsync(uri);
//     if (fileInfo.size && fileInfo.size > MAX_IMAGE_SIZE) {
//       return 'Image size must be less than 100KB.';
//     }
//     return null;
//   } catch {
//     return 'Could not validate image.';
//   }
// }