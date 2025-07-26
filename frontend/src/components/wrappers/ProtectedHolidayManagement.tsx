import EnhancedPrivateRoute from '../auth/EnhancedPrivateRoute';
import { USER_ROLES } from '../../constants/roles';
import HolidayManagement from '../../pages/custom/HolidayManagement/HolidayManagement';

export default function ProtectedHolidayManagement() {
  return (
    <EnhancedPrivateRoute 
      requiredRoles={[USER_ROLES.ADMIN, USER_ROLES.USER]}
      autoLogout={true}
      showUnauthorizedToast={true}
    >
      <HolidayManagement />
    </EnhancedPrivateRoute>
  );
}
