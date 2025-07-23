# ImgBB Integration for Image Uploads

## Overview

The signup form now integrates with ImgBB for secure image hosting using your API key. Users can upload profile photos during registration.

## Features

### 1. **File Upload**
- Drag & drop or click to select image files
- Real-time validation (file type, size)
- Loading states during upload
- Image preview after upload

### 2. **Manual URL Input**
- Alternative option to enter image URL manually
- Works alongside file upload
- Validates URLs

### 3. **Image Validation**
- **File Types**: JPEG, PNG, GIF, BMP, WebP
- **File Size**: Maximum 10MB
- **Real-time feedback** for invalid files

### 4. **User Experience**
- Loading spinner during upload
- Success/error toast notifications
- Image preview with fallback
- Responsive design

## API Integration

### ImgBB Upload
```typescript
// Upload file to ImgBB
const imageUrl = await uploadImageToImgBB(file);

// Upload from URL
const imageUrl = await uploadImageFromUrlToImgBB(imageUrl);
```

### Form Data
The uploaded image URL is included in the signup form data:
```json
{
  "email": "user@gmail.com",
  "password": "password123",
  "name": "Test User",
  "photoURL": "https://i.ibb.co/abc123/image.jpg",
  "gender": "Male"
}
```

## Utility Functions

### `uploadImageToImgBB(file, expiration?)`
- Uploads image file to ImgBB
- Returns the direct image URL
- Optional expiration parameter (max 180 days)

### `validateImageFile(file)`
- Validates file type and size
- Returns validation result with error message

### `getImageDimensions(file)`
- Gets image width and height
- Useful for aspect ratio validation

## Usage Examples

### Basic Upload
```tsx
import { uploadImageToImgBB } from '../utils/imgbb';

const handleFileUpload = async (file: File) => {
  try {
    const imageUrl = await uploadImageToImgBB(file);
    console.log('Uploaded image URL:', imageUrl);
  } catch (error) {
    console.error('Upload failed:', error.message);
  }
};
```

### With Validation
```tsx
import { validateImageFile, uploadImageToImgBB } from '../utils/imgbb';

const handleFileUpload = async (file: File) => {
  const validation = validateImageFile(file);
  if (!validation.isValid) {
    alert(validation.error);
    return;
  }

  try {
    const imageUrl = await uploadImageToImgBB(file);
    setProfilePhoto(imageUrl);
  } catch (error) {
    alert('Upload failed: ' + error.message);
  }
};
```

### Component Integration
```tsx
function ImageUploader({ onImageUploaded }) {
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      onImageUploaded(url);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <input 
      type="file" 
      accept="image/*" 
      onChange={handleUpload}
      disabled={isUploading}
    />
  );
}
```

## Configuration

### API Key
Your ImgBB API key is stored in `src/utils/imgbb.ts`:
```typescript
const IMGBB_API_KEY = "9d6b1c613680574681a8cb6de2e44fc1";
```

### File Limits
- **Maximum file size**: 10MB (configurable)
- **Supported formats**: JPEG, PNG, GIF, BMP, WebP
- **Upload timeout**: 30 seconds (default fetch timeout)

### ImgBB Features
- **Free hosting**: Images hosted on ImgBB servers
- **Direct links**: Direct image URLs for embedding
- **Expiration**: Optional expiration dates (up to 180 days)
- **Bandwidth**: Unlimited bandwidth for image serving

## Security Considerations

1. **API Key Protection**: Consider moving to environment variables
2. **File Validation**: Client-side validation + server-side validation recommended
3. **Content Filtering**: ImgBB may have content policies
4. **Rate Limiting**: ImgBB may have rate limits for uploads

## Error Handling

Common error scenarios:
- **Network errors**: Connection issues, timeouts
- **File validation**: Invalid file type/size
- **API errors**: ImgBB service issues, quota exceeded
- **Server errors**: HTTP 500, service unavailable

All errors are caught and displayed as user-friendly messages via toast notifications.

## Benefits

1. **No Backend Storage**: Images hosted externally
2. **Fast CDN**: ImgBB provides fast image delivery
3. **Free Service**: No cost for image hosting
4. **Easy Integration**: Simple API with good documentation
5. **Reliable**: Established service with good uptime

## Future Enhancements

Possible improvements:
- Image resizing/compression before upload
- Multiple image uploads
- Crop/edit functionality
- Progress indicators for large files
- Batch upload capabilities
