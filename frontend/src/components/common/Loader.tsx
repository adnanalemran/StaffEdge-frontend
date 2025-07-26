import React from 'react';

interface LoaderProps {
  width?: string;
  height?: string;
}

const Loader: React.FC<LoaderProps> = ({ width = "24", height = "24" }) => {
  return (
    <div 
      className="animate-spin rounded-full border-4 border-gray-300 border-t-blue-600"
      style={{ width: `${width}px`, height: `${height}px` }}
    />
  );
};

export default Loader;
