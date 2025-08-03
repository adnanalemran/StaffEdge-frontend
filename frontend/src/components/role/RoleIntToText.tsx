import React from 'react';
import { Role } from '../../types/user';

interface RoleIntToTextProps {
    prop: number | Role | undefined;
}

const RoleIntToText: React.FC<RoleIntToTextProps> = ({prop}) => {
    const roleMap: Record<number, string> = {
        0: 'Admin',
        1: 'Employee', 
        2: 'User'
    };
    
    const roleValue = typeof prop === 'number' ? prop : Number(prop);
    
    return (
        <div>
            {prop !== undefined && roleMap[roleValue] ? roleMap[roleValue] : 'Unknown'}
        </div>
    );
};

export default RoleIntToText;