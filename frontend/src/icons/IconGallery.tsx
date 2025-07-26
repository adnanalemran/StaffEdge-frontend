// import React from "react";
import * as Icons from "./index"; // Update this path

const IconGallery = () => {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Icon Gallery</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
        {Object.entries(Icons).map(([name, Icon]) => (
          <div
            key={name}
            className="flex flex-col items-center justify-center gap-2 p-4 border rounded shadow-sm hover:shadow-md transition"
          >
            <Icon className="w-8 h-8 text-gray-700" />
            <span className="text-xs text-center break-words">{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IconGallery;
