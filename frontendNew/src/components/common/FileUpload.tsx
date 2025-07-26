import React from 'react';

interface FileUploadProps {
  label: string;
  id: string;
  accept?: string;
  error?: string;
  required?: boolean;
  onChange: (file: File | null) => void;
  selectedFile: File | null;
}

const FileUpload: React.FC<FileUploadProps> = ({
  label,
  id,
  accept,
  error,
  required,
  onChange,
  selectedFile,
}) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    onChange(file);
  };

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="mt-1 flex items-center">
        <label
          htmlFor={id}
          className="relative cursor-pointer rounded-md bg-white font-medium text-blue-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-2 hover:text-blue-500"
        >
          <span className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
            Choose File
          </span>
          <input
            id={id}
            type="file"
            accept={accept}
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
        {selectedFile && (
          <p className="ml-4 text-sm text-gray-500">
            Selected: {selectedFile.name}
          </p>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default FileUpload; 