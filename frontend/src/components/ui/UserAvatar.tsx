import React from 'react';

interface UserAvatarProps {
  src?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  fallbackSrc?: string;
}

const UserAvatar: React.FC<UserAvatarProps> = ({ 
  src, 
  alt = "User", 
  size = 'md', 
  className = "",
  fallbackSrc = "/images/user/owner.jpg"
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-11 h-11', 
    lg: 'w-16 h-16',
    xl: 'w-20 h-20'
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement;
    if (target.src !== fallbackSrc) {
      target.src = fallbackSrc;
    }
  };

  return (
    <div className={`overflow-hidden object-cover rounded-full border border-gray-200 dark:border-gray-800 ${sizeClasses[size]} ${className}`}>
      <img 
        src={src || fallbackSrc} 
        alt={alt}
        className="w-full h-full object-cover"
        onError={handleImageError}
      />
    </div>
  );
};

export default UserAvatar;
