import React from 'react';

interface LoaderProps {
  width?: string;
  height?: string;
}

const Loader: React.FC<LoaderProps> = ({ width = 'w-12', height = 'h-12' }) => {
  return (
    <div className={`flex justify-center items-center ${height} ${width}`}>
      <div className="animate-spin rounded-full border-b-2 border-blue-600 h-8 w-8"></div>
    </div>
  );
};

export default Loader;
