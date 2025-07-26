import { FaImage } from "react-icons/fa";

export default function ThreeColumnImageGrid() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      <div>
        <div className="h-32 border border-gray-200 rounded-xl dark:border-gray-800 flex items-center justify-center bg-gray-100 dark:bg-gray-800">
          <div className="text-center">
            <FaImage className="w-10 h-10 text-gray-400 dark:text-gray-600 mx-auto mb-1" />
            <p className="text-gray-500 dark:text-gray-400 text-xs">Image 1</p>
          </div>
        </div>
      </div>

      <div>
        <div className="h-32 border border-gray-200 rounded-xl dark:border-gray-800 flex items-center justify-center bg-gray-100 dark:bg-gray-800">
          <div className="text-center">
            <FaImage className="w-10 h-10 text-gray-400 dark:text-gray-600 mx-auto mb-1" />
            <p className="text-gray-500 dark:text-gray-400 text-xs">Image 2</p>
          </div>
        </div>
      </div>

      <div>
        <div className="h-32 border border-gray-200 rounded-xl dark:border-gray-800 flex items-center justify-center bg-gray-100 dark:bg-gray-800">
          <div className="text-center">
            <FaImage className="w-10 h-10 text-gray-400 dark:text-gray-600 mx-auto mb-1" />
            <p className="text-gray-500 dark:text-gray-400 text-xs">Image 3</p>
          </div>
        </div>
      </div>
    </div>
  );
}
