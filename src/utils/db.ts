import { get, set, del } from 'idb-keyval';

const MAX_IMAGE_DIMENSION = 800; // Maximum width or height in pixels

const compressImage = (file: File): Promise<Blob> => {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      
      let width = img.width;
      let height = img.height;
      
      // Calculate new dimensions while maintaining aspect ratio
      if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
        if (width > height) {
          height = Math.round((height * MAX_IMAGE_DIMENSION) / width);
          width = MAX_IMAGE_DIMENSION;
        } else {
          width = Math.round((width * MAX_IMAGE_DIMENSION) / height);
          height = MAX_IMAGE_DIMENSION;
        }
      }
      
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return resolve(file); // fallback to original if canvas fails
      }
      
      ctx.drawImage(img, 0, 0, width, height);
      
      // Compress to 80% quality JPEG
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          resolve(file); // fallback
        }
      }, 'image/jpeg', 0.8);
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file); // fallback if loading fails
    };
    
    img.src = url;
  });
};

export const saveImage = async (file: File): Promise<string> => {
  const compressedBlob = await compressImage(file);
  const id = `img_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  await set(id, compressedBlob);
  return id;
};

export const getImage = async (id: string): Promise<string | null> => {
  try {
    const file = await get<Blob>(id);
    if (file) {
      return URL.createObjectURL(file);
    }
    return null;
  } catch (error) {
    console.error('Failed to get image from IndexedDB', error);
    return null;
  }
};

export const deleteImage = async (id: string): Promise<void> => {
  await del(id);
};
