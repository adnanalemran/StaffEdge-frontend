import React from 'react';
import { Role } from '../../types/user';

interface RoleIntToTextProps {
    prop: number | Role | undefined;
}

const RoleIntToText: React.FC<RoleIntToTextProps> = ({prop}) => {
    const roleMap: Record<number, string> = {
        1: 'Admin',
        2: 'Employee', 
        3: 'User'
    };
    
    const roleValue = typeof prop === 'string' 
        ? parseInt(prop as string) 
        : typeof prop === 'number' 
            ? prop 
            : Number(prop);
    
    return (
        <div>
            {prop !== undefined && roleMap[roleValue] ? roleMap[roleValue] : 'Unknown'}
        </div>
    );
};

export default RoleIntToText;