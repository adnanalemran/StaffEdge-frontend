import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import SignIn from "./pages/AuthPages/SignIn";
import SignUp from "./pages/AuthPages/SignUp";
import NotFound from "./pages/OtherPage/NotFound";
import UserProfiles from "./pages/UserProfiles";
import Videos from "./pages/UiElements/Videos";
import Images from "./pages/UiElements/Images";
import Alerts from "./pages/UiElements/Alerts";
import Badges from "./pages/UiElements/Badges";
import Avatars from "./pages/UiElements/Avatars";
import Buttons from "./pages/UiElements/Buttons";
import LineChart from "./pages/Charts/LineChart";
import BarChart from "./pages/Charts/BarChart";
import Calendar from "./pages/Calendar";
import BasicTables from "./pages/Tables/BasicTables";
import FormElements from "./pages/Forms/FormElements";
import Blank from "./pages/Blank";
import AppLayout from "./layout/AppLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";
import Home from "./pages/Dashboard/Home";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/auth/PrivateRoute";
import TimeSheet from "./pages/custom/TimeSheet/TimeSheet";
import IconGallery from "./pages/UiElements/IconGallery";
import HolidayManagement from "./pages/custom/HolidayManagement/HolidayManagement";
import EnhancedPrivateRoute from "./components/auth/EnhancedPrivateRoute";
import { ROUTES } from "./router";
import { USER_ROLES } from "./constants/roles";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Dashboard Layout */}
          <Route element={<AppLayout />}>
            <Route index path={ROUTES.HOME} element={<PrivateRoute><Home /></PrivateRoute>} />
            {/* <Route index path={ROUTES.TIME_SHEET} element={<PrivateRoute><TimeSheet /></PrivateRoute>} /> */}
            <Route index path={ROUTES.TIME_SHEET} element={<TimeSheet />} />
            <Route path={ROUTES.HOLIDAY_MANAGEMENT} element={
              <EnhancedPrivateRoute 
                requiredRoles={[USER_ROLES.ADMIN, USER_ROLES.USER]}
                autoLogout={true}
                showUnauthorizedToast={true}
              >
                <HolidayManagement />
              </EnhancedPrivateRoute>
            } />

            {/* Others Page */}
            <Route path={ROUTES.PROFILE} element={<UserProfiles />} />
            <Route path={ROUTES.CALENDAR} element={<Calendar />} />
            <Route path={ROUTES.BLANK} element={<Blank />} />
            <Route path={ROUTES.ICONS} element={<IconGallery />} />

            {/* Forms */}
            <Route path={ROUTES.FORM_ELEMENTS} element={<FormElements />} />

            {/* Tables */}
            <Route path={ROUTES.BASIC_TABLES} element={<BasicTables />} />

            {/* Ui Elements */}
            <Route path={ROUTES.ALERTS} element={<Alerts />} />
            <Route path={ROUTES.AVATARS} element={<Avatars />} />
            <Route path={ROUTES.BADGES} element={<Badges />} />
            <Route path={ROUTES.BUTTONS} element={<Buttons />} />
            <Route path={ROUTES.IMAGES} element={<Images />} />
            <Route path={ROUTES.VIDEOS} element={<Videos />} />

            {/* Charts */}
            <Route path={ROUTES.LINE_CHART} element={<LineChart />} />
            <Route path={ROUTES.BAR_CHART} element={<BarChart />} />
          </Route>

          {/* Auth Layout */}
          <Route path={ROUTES.LOGIN} element={<SignIn />} />
          <Route path={ROUTES.SIGNUP} element={<SignUp />} />

          {/* Fallback Route */}
          <Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
