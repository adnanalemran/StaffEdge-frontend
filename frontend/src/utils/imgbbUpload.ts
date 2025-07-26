// ImgBB image upload utility

const IMGBB_API_KEY = "9d6b1c613680574681a8cb6de2e44fc1";

export interface ImgBBUploadResponse {
  success: boolean;
  data?: {
    id: string;
    title: string;
    url_viewer: string;
    url: string;
    display_url: string;
    width: string;
    height: string;
    size: number;
    time: string;
    expiration: string;
    image: {
      filename: string;
      name: string;
      mime: string;
      extension: string;
      url: string;
    };
    thumb: {
      filename: string;
      name: string;
      mime: string;
      extension: string;
      url: string;
    };
    medium: {
      filename: string;
      name: string;
      mime: string;
      extension: string;
      url: string;
    };
    delete_url: string;
  };
  error?: {
    message: string;
    code: number;
  };
}

/**
 * Upload image to ImgBB
 * @param file - The image file to upload
 * @param expiration - Optional expiration time in seconds (max 15552000 = 180 days)
 * @returns Promise with the uploaded image URL
 */
export const uploadImageToImgBB = async (
  file: File, 
  expiration?: number
): Promise<string> => {
  // Validate file type
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file');
  }

  // Validate file size (ImgBB max is 32MB, but we'll limit to 10MB for better UX)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    throw new Error('Image size should be less than 10MB');
  }

  const formData = new FormData();
  formData.append('image', file);
  formData.append('key', IMGBB_API_KEY);
  
  if (expiration) {
    formData.append('expiration', expiration.toString());
  }

  try {
    const response = await fetch('https://api.imgbb.com/1/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result: ImgBBUploadResponse = await response.json();
    
    if (result.success && result.data) {
      return result.data.url;
    } else {
      throw new Error(result.error?.message || 'Upload failed');
    }
  } catch (error) {
    console.error('Image upload error:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to upload image. Please try again.');
  }
};

/**
 * Upload image from URL to ImgBB
 * @param imageUrl - The URL of the image to upload
 * @param expiration - Optional expiration time in seconds
 * @returns Promise with the uploaded image URL
 */
export const uploadImageFromUrlToImgBB = async (
  imageUrl: string, 
  expiration?: number
): Promise<string> => {
  const formData = new FormData();
  formData.append('image', imageUrl);
  formData.append('key', IMGBB_API_KEY);
  
  if (expiration) {
    formData.append('expiration', expiration.toString());
  }

  try {
    const response = await fetch('https://api.imgbb.com/1/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result: ImgBBUploadResponse = await response.json();
    
    if (result.success && result.data) {
      return result.data.url;
    } else {
      throw new Error(result.error?.message || 'Upload failed');
    }
  } catch (error) {
    console.error('Image upload error:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to upload image from URL. Please try again.');
  }
};

/**
 * Validate image file before upload
 * @param file - The file to validate
 * @returns Object with validation result and error message if any
 */
export const validateImageFile = (file: File): { isValid: boolean; error?: string } => {
  // Check file type
  if (!file.type.startsWith('image/')) {
    return { isValid: false, error: 'Please select a valid image file' };
  }

  // Check file size (10MB limit)
  const maxSize = 10 * 1024 * 1024;
  if (file.size > maxSize) {
    return { isValid: false, error: 'Image size should be less than 10MB' };
  }

  // Check for common image formats
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return { isValid: false, error: 'Supported formats: JPEG, PNG, GIF, BMP, WebP' };
  }

  return { isValid: true };
};

/**
 * Get image dimensions from file
 * @param file - The image file
 * @returns Promise with image dimensions
 */
export const getImageDimensions = (file: File): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.width, height: img.height });
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };
    
    img.src = url;
  });
};
