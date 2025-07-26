import { FaImage } from "react-icons/fa";

export default function ResponsiveImage() {
  return (
    <div className="relative">
      <div className="overflow-hidden">
        <div className="w-full h-48 border border-gray-200 rounded-xl dark:border-gray-800 flex items-center justify-center bg-gray-100 dark:bg-gray-800">
          <div className="text-center">
            <FaImage className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-2" />
            <p className="text-gray-500 dark:text-gray-400 text-sm">Responsive Image Placeholder</p>
          </div>
        </div>
      </div>
    </div>
  );
}
