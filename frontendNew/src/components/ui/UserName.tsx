import React from 'react';

interface UserNameProps {
  name?: string | null;
  email?: string | null;
  fallback?: string;
  showEmail?: boolean;
  className?: string;
}

const UserName: React.FC<UserNameProps> = ({ 
  name, 
  email, 
  fallback = "User", 
  showEmail = false,
  className = ""
}) => {
  const displayName = name || (email ? email.split('@')[0] : fallback);
  
  return (
    <span className={className}>
      {displayName}
      {showEmail && email && name && (
        <span className="block text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          {email}
        </span>
      )}
    </span>
  );
};

export default UserName;
