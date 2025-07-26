import React from 'react';

interface RoleIntToTextProps {
    prop: number;
}

const RoleIntToText: React.FC<RoleIntToTextProps> = ({prop}) => {
    const roleMap: Record<number, string> = {
        
        1: 'Administrator',
        2: 'Citizen',
        3: 'Staff',
    };
    return (
        <div>
            
            {roleMap[prop] ? roleMap[prop] : 'Unknown'}
        </div>
    );
};

export default RoleIntToText;