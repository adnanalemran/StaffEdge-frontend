import React from 'react';
import { useImageUpload } from '../../hooks/useImageUpload';
import Input from '../form/input/InputField';
import Label from '../form/Label';

interface ImageUploadProps {
  label?: string;
  required?: boolean;
  onImageSelect?: (file: File | null) => void;
  onImageUpload?: (url: string) => void;
  onError?: (error: string) => void;
  allowUrl?: boolean;
  urlValue?: string;
  onUrlChange?: (url: string) => void;
  className?: string;
  disabled?: boolean;
}

const ImageUpload: React.FC<ImageUploadProps> = ({
  label = "Photo",
  required = false,
  onImageSelect,
  onImageUpload,
  onError,
  allowUrl = true,
  urlValue = "",
  onUrlChange,
  className = "",
  disabled = false,
}) => {
  const {
    imageFile,
    imagePreview,
    uploading,
    error,
    handleImageChange,
    uploadImage,
    clearImage,
  } = useImageUpload(onError);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleImageChange(e);
    const file = e.target.files?.[0] || null;
    if (onImageSelect) {
      onImageSelect(file);
    }
  };

  const handleUpload = async () => {
    const url = await uploadImage();
    if (url && onImageUpload) {
      onImageUpload(url);
    }
  };

  const handleClear = () => {
    clearImage();
    if (onImageSelect) {
      onImageSelect(null);
    }
    if (onUrlChange) {
      onUrlChange('');
    }
  };

  return (
    <div className={className}>
      <Label>
        {label} {required && <span className="text-error-500">*</span>}
      </Label>
      
      <div className="space-y-3">
        {/* Image Preview */}
        {imagePreview && (
          <div className="flex flex-col items-center space-y-2">
            <img
              src={imagePreview}
              alt="Preview"
              className="w-24 h-24 object-cover rounded-full border-2 border-gray-300"
            />
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={handleClear}
                className="text-sm text-red-600 hover:text-red-800"
                disabled={disabled || uploading}
              >
                Remove Image
              </button>
              {onImageUpload && (
                <button
                  type="button"
                  onClick={handleUpload}
                  className="text-sm text-blue-600 hover:text-blue-800"
                  disabled={disabled || uploading}
                >
                  {uploading ? 'Uploading...' : 'Upload'}
                </button>
              )}
            </div>
          </div>
        )}
        
        {/* File Input */}
        <div>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={disabled || uploading}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 disabled:opacity-50"
          />
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Upload an image file (max 10MB){allowUrl ? ' or use the URL field below' : ''}
          </p>
        </div>

        {/* URL Input */}
        {allowUrl && (
          <>
            {/* OR Divider */}
            <div className="flex items-center">
              <div className="flex-1 border-t border-gray-300"></div>
              <span className="px-3 text-sm text-gray-500">OR</span>
              <div className="flex-1 border-t border-gray-300"></div>
            </div>

            {/* Photo URL Input */}
            <Input
              type="url"
              placeholder="Enter your photo URL"
              value={urlValue}
              onChange={(e) => onUrlChange?.(e.target.value)}
              disabled={!!imageFile || disabled || uploading}
            />
            {imageFile && (
              <p className="text-sm text-gray-500">
                Clear the uploaded file to use URL instead
              </p>
            )}
          </>
        )}

        {/* Error Display */}
        {error && (
          <div className="text-red-500 text-sm">{error}</div>
        )}
      </div>
    </div>
  );
};

export default ImageUpload;
