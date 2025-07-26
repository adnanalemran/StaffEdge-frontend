import { useState } from 'react';
import { uploadImageToImgBB, validateImageFile } from '../utils/imgbbUpload';

interface UseImageUploadReturn {
  imageFile: File | null;
  imagePreview: string;
  uploading: boolean;
  error: string;
  handleImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  uploadImage: () => Promise<string | null>;
  clearImage: () => void;
  setError: (error: string) => void;
}

/**
 * Custom hook for handling image upload with ImgBB
 * @param onError - Optional callback for handling errors
 * @returns Object with image upload state and functions
 */
export const useImageUpload = (onError?: (error: string) => void): UseImageUploadReturn => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string>('');

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate using the utility function
      const validation = validateImageFile(file);
      if (!validation.isValid) {
        const errorMsg = validation.error || 'Invalid file';
        setError(errorMsg);
        if (onError) onError(errorMsg);
        return;
      }

      setImageFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setError('');
    }
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile) return null;

    setUploading(true);
    setError('');

    try {
      const url = await uploadImageToImgBB(imageFile);
      return url;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to upload image';
      setError(errorMsg);
      if (onError) onError(errorMsg);
      return null;
    } finally {
      setUploading(false);
    }
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview('');
    setError('');
    // Clear the file input
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  };

  return {
    imageFile,
    imagePreview,
    uploading,
    error,
    handleImageChange,
    uploadImage,
    clearImage,
    setError,
  };
};
