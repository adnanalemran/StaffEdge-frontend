import { FaImage } from "react-icons/fa";

export default function TwoColumnImageGrid() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <div>
        <div className="h-40 border border-gray-200 rounded-xl dark:border-gray-800 flex items-center justify-center bg-gray-100 dark:bg-gray-800">
          <div className="text-center">
            <FaImage className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-2" />
            <p className="text-gray-500 dark:text-gray-400 text-xs">Image 1</p>
          </div>
        </div>
      </div>

      <div>
        <div className="h-40 border border-gray-200 rounded-xl dark:border-gray-800 flex items-center justify-center bg-gray-100 dark:bg-gray-800">
          <div className="text-center">
            <FaImage className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-2" />
            <p className="text-gray-500 dark:text-gray-400 text-xs">Image 2</p>
          </div>
        </div>
      </div>
    </div>
  );
}
