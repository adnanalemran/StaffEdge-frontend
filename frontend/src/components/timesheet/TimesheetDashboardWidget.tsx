import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { timesheetService, Status } from '../../services/timesheetService';
import useAuth from '../../hooks/useAuth';

const TimesheetDashboardWidget: React.FC = () => {
  const { getRole } = useAuth();
  const userRole = getRole();
  const isAdmin = userRole === 0;
 
 

  return (
    <div className="bg-white rounded-lg shadow">
      
    </div>
  );
};

export default TimesheetDashboardWidget;
