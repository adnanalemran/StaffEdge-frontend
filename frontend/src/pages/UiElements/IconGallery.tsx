import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import PageMeta from "../../components/common/PageMeta";
import { 
  FaTh, 
  FaTable, 
  FaCalendarAlt, 
  FaUser, 
  FaList, 
  FaFileAlt,
  FaChevronDown,
  FaEllipsisH,
  FaPlus,
  FaEdit,
  FaTrash,
  FaEye,
  FaEyeSlash,
  FaClock,
  FaEnvelope,
  FaTimes,
  FaBusinessTime,
  FaImage
} from "react-icons/fa";

export default function IconGallery() {
  const icons = [
    { name: "FaTh", component: FaTh },
    { name: "FaTable", component: FaTable },
    { name: "FaCalendarAlt", component: FaCalendarAlt },
    { name: "FaUser", component: FaUser },
    { name: "FaList", component: FaList },
    { name: "FaFileAlt", component: FaFileAlt },
    { name: "FaChevronDown", component: FaChevronDown },
    { name: "FaEllipsisH", component: FaEllipsisH },
    { name: "FaPlus", component: FaPlus },
    { name: "FaEdit", component: FaEdit },
    { name: "FaTrash", component: FaTrash },
    { name: "FaEye", component: FaEye },
    { name: "FaEyeSlash", component: FaEyeSlash },
    { name: "FaClock", component: FaClock },
    { name: "FaEnvelope", component: FaEnvelope },
    { name: "FaTimes", component: FaTimes },
    { name: "FaBusinessTime", component: FaBusinessTime },
    { name: "FaImage", component: FaImage },
  ];

  return (
    <>
      <PageMeta
        title="React Icons Gallery | TailAdmin - React.js Admin Dashboard Template"
        description="This is React Icons Gallery page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="Icons Gallery" />
      <div className="space-y-5 sm:space-y-6">
        <ComponentCard title="React Icons">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10">
            {icons.map((icon) => {
              const IconComponent = icon.component;
              return (
                <div
                  key={icon.name}
                  className="flex flex-col items-center justify-center p-4 border border-gray-200 rounded-lg dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <IconComponent className="w-8 h-8 text-gray-600 dark:text-gray-400 mb-2" />
                  <span className="text-xs text-gray-500 dark:text-gray-400 text-center">
                    {icon.name}
                  </span>
                </div>
              );
            })}
          </div>
        </ComponentCard>
        <ComponentCard title="About React Icons">
          <div className="prose dark:prose-invert max-w-none">
            <p>
              This page demonstrates the use of React Icons library which provides popular icon sets as React components.
              We've replaced all SVG icon files with React Icons for better performance and maintainability.
            </p>
            <ul>
              <li>Better tree-shaking - only used icons are bundled</li>
              <li>Consistent styling and sizing</li>
              <li>TypeScript support</li>
              <li>No need to manage icon files</li>
            </ul>
          </div>
        </ComponentCard>
      </div>
    </>
  );
}
