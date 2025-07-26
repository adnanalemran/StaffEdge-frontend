import { FaUser } from "react-icons/fa";

interface AvatarProps {
  src?: string; // URL of the avatar image (now optional)
  alt?: string; // Alt text for the avatar
  size?: "xsmall" | "small" | "medium" | "large" | "xlarge" | "xxlarge"; // Avatar size
  status?: "online" | "offline" | "busy" | "none"; // Status indicator
  useIcon?: boolean; // Whether to use icon instead of image
}

const sizeClasses = {
  xsmall: "h-6 w-6 max-w-6",
  small: "h-8 w-8 max-w-8",
  medium: "h-10 w-10 max-w-10",
  large: "h-12 w-12 max-w-12",
  xlarge: "h-14 w-14 max-w-14",
  xxlarge: "h-16 w-16 max-w-16",
};

const statusSizeClasses = {
  xsmall: "h-1.5 w-1.5 max-w-1.5",
  small: "h-2 w-2 max-w-2",
  medium: "h-2.5 w-2.5 max-w-2.5",
  large: "h-3 w-3 max-w-3",
  xlarge: "h-3.5 w-3.5 max-w-3.5",
  xxlarge: "h-4 w-4 max-w-4",
};

const statusColorClasses = {
  online: "bg-success-500",
  offline: "bg-error-400",
  busy: "bg-warning-500",
};

const Avatar: React.FC<AvatarProps> = ({
  src,
  alt = "User Avatar",
  size = "medium",
  status = "none",
  useIcon = false,
}) => {
  return (
    <div className={`relative rounded-full ${sizeClasses[size]}`}>
      {/* Avatar Image or Icon */}
      {!useIcon && src ? (
        <img src={src} alt={alt} className="object-cover rounded-full w-full h-full" />
      ) : (
        <div className={`flex items-center justify-center bg-gray-200 dark:bg-gray-700 rounded-full w-full h-full`}>
          <FaUser className={`text-gray-500 dark:text-gray-400 ${
            size === 'xsmall' ? 'w-3 h-3' :
            size === 'small' ? 'w-4 h-4' :
            size === 'medium' ? 'w-5 h-5' :
            size === 'large' ? 'w-6 h-6' :
            size === 'xlarge' ? 'w-7 h-7' : 'w-8 h-8'
          }`} />
        </div>
      )}

      {/* Status Indicator */}
      {status !== "none" && (
        <span
          className={`absolute bottom-0 right-0 rounded-full border-[1.5px] border-white dark:border-gray-900 ${
            statusSizeClasses[size]
          } ${statusColorClasses[status] || ""}`}
        ></span>
      )}
    </div>
  );
};

export default Avatar;
