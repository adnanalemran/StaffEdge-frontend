import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"; // Fix: Change to react-router-dom
import SignIn from "../pages/AuthPages/SignIn";
import SignUp from "../pages/AuthPages/SignUp";
import NotFound from "../pages/OtherPage/NotFound";
import UserProfiles from "../pages/UserProfiles";
import EditProfilePage from "../pages/EditProfile";

import Images from "../pages/UiElements/Images";
 
import BarChart from "../pages/Charts/BarChart";

import FormElements from "../pages/Forms/FormElements";
import Blank from "../pages/Blank";
import AppLayout from "../layout/AppLayout";
import { ScrollToTop } from "../components/common/ScrollToTop";
import Home from "../pages/Dashboard/Home";
import PrivateRoute from "./PrivateRoute";
import useAuth from "../hooks/useAuth";

import HelpInfoPage from "../pages/HelpInfo/HelpInfoPage";
import AboutUsPage from "../pages/AboutUs/AboutUsPage";

import { WeekendPage } from "../pages/Weekend/WeekendPage";
import RoleManagement from "../pages/RoleManagement";
import HolidayManagement from "../pages/HolidayManagement";
import LeaveManagement from "../pages/LeaveManagement";
import LeaveApplicationManagement from "../pages/LeaveApplicationManagement";
import LeaveManagementDashboard from "../pages/LeaveManagementDashboard";
import TimesheetCreate from "../pages/Timesheet/TimesheetCreate";
import TimesheetEdit from "../pages/Timesheet/TimesheetEdit";
import TimesheetReports from "../pages/Timesheet/TimesheetReports";
import TimesheetApproval from "../pages/Timesheet/TimesheetApproval";
import TimesheetPage from "../pages/Timesheet/TimesheetPage";
import ComeInSoon from "../pages/OtherPage/ComeInSoon";

// Timesheet Pages



// Role-based Route Component
const RoleBasedRoute = ({ children, allowedRoles }: { children: React.ReactNode; allowedRoles: number[] }) => {
  const { getRole } = useAuth();
  const userRole = getRole();

  if (typeof userRole !== "number" || !allowedRoles.includes(Number(userRole))) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};


export default function App() {
  const { getRole } = useAuth();
  console.log("Current user role:", getRole());

  return (
    <Router>
      <ScrollToTop />
      <Routes>

        <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
          <Route index path="/" element={<Home />} />

          {/* Timesheet Routes - Available to all authenticated users */}

          <Route path="/timesheet" element={<TimesheetPage />} />
          <Route path="/timesheet/create" element={<TimesheetCreate />} />
          <Route path="/timesheet/edit/:id" element={<TimesheetEdit />} />
          <Route path="/timesheet/reports" element={<TimesheetReports />} />

          {/* Admin-only Timesheet Routes */}
          <Route path="/timesheet/approval" element={
            <RoleBasedRoute allowedRoles={[0]}>
              <TimesheetApproval />
            </RoleBasedRoute>
          } />

          {/* Admin-only routes */}
          <Route path="/weekend" element={
            <RoleBasedRoute allowedRoles={[0,1,2]}>
              <WeekendPage />
            </RoleBasedRoute>
          } />
          <Route path="/role-management" element={
            <RoleBasedRoute allowedRoles={[0]}>
              <RoleManagement />
            </RoleBasedRoute>
          } />
          <Route path="/holiday-management" element={
            <RoleBasedRoute allowedRoles={[0,1,2]}>
              <HolidayManagement />
            </RoleBasedRoute>
          } />
         
          <Route path="/leave-setup" element={
            <RoleBasedRoute allowedRoles={[1]}>
              <LeaveManagement />
            </RoleBasedRoute>
          } />
          
          {/* Leave Application Routes - Available to all authenticated users */}
          <Route path="/leave-applications" element={<LeaveApplicationManagement />} />
          <Route path="/leave-dashboard" element={<LeaveManagementDashboard />} />


          <Route path="/bar-chart" element={
            <RoleBasedRoute allowedRoles={[0]}>
              <BarChart />
            </RoleBasedRoute>
          } />


          <Route path="/notices" element={
            <RoleBasedRoute allowedRoles={[0, 1]}>
              <ComeInSoon />
            </RoleBasedRoute>
          } />
          <Route path="/handbook" element={
            <RoleBasedRoute allowedRoles={[0, 1]}>
              <ComeInSoon />
            </RoleBasedRoute>
          } />


 

          {/* Others Page */}
          <Route path="/profile" element={<UserProfiles />} />
          <Route path="/edit-profile" element={<EditProfilePage />} />
          <Route path="/edit-profile/:userId" element={<EditProfilePage />} />
          <Route path="/help-info" element={<HelpInfoPage />} />
          <Route path="/about-us" element={<AboutUsPage />} />

          {/* Ui Elements */}
          <Route path="/soon" element={<Blank />} />

          {/* Forms */}
          <Route path="/form-elements" element={<FormElements />} />

          {/* Ui Elements */}
          <Route path="/images" element={<Images />} />

          {/* Charts */}

        </Route>

        {/* Public (Auth) Routes */}
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />

        {/* 404 Page */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}