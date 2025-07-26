import { BrowserRouter as Router, Routes, Route } from "react-router-dom"; // Fix: Change to react-router-dom
import SignIn from "../pages/AuthPages/SignIn";
import SignUp from "../pages/AuthPages/SignUp";
import NotFound from "../pages/OtherPage/NotFound";
import UserProfiles from "../pages/UserProfiles";
import Videos from "../pages/UiElements/Videos";
import Images from "../pages/UiElements/Images";
import Alerts from "../pages/UiElements/Alerts";
import Badges from "../pages/UiElements/Badges";
import Avatars from "../pages/UiElements/Avatars";
import Buttons from "../pages/UiElements/Buttons";
import LineChart from "../pages/Charts/LineChart";
import BarChart from "../pages/Charts/BarChart";
 
 
import FormElements from "../pages/Forms/FormElements";
import Blank from "../pages/Blank";
import AppLayout from "../layout/AppLayout";
import { ScrollToTop } from "../components/common/ScrollToTop";
import Home from "../pages/Dashboard/Home";
import PrivateRoute from "./PrivateRoute";
import useAuth from "../hooks/useAuth";
import Citys from "../pages/Citys/Citys";
 
import WeatherPage from "../pages/Weather/WeatherPage";
import HelpInfoPage from "../pages/HelpInfo/HelpInfoPage";
import AboutUsPage from "../pages/AboutUs/AboutUsPage";
import AddCity from "../pages/Citys/AddCity";
import Complaints from "../pages/complaint/Complaints";
import AddComplaint from "../pages/complaint/AddComplaint";
import EditComplaint from "../pages/complaint/EditComplaint";


export default function App() {
  const { getRole } = useAuth();
  console.log("getRole", getRole());
  return (
    <Router>
      <ScrollToTop />
      <Routes>

        {/* Protected (Private) Routes */}
        <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
          <Route index path="/" element={<Home />} />
          {
            //Administrator
            getRole() === 1 && (<>
              <Route path="/citys" element={<Citys />} />
              <Route path="/add-city" element={<AddCity />} />
              <Route path="/line-chart" element={<LineChart />} />
              <Route path="/bar-chart" element={<BarChart />} />
              <Route path="/complaints" element={<Complaints />} />
              <Route path="/complaints/add" element={<AddComplaint />} />
              <Route path="/complaints/:id/edit" element={<EditComplaint />} />
            </>
            )}

            // Citizen
          {
            getRole() === 2 && (<>
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/avatars" element={<Avatars />} />
              <Route path="/badge" element={<Badges />} />
              <Route path="/buttons" element={<Buttons />} />
              <Route path="/complaints" element={<Complaints />} />
              <Route path="/complaints/add" element={<AddComplaint />} />
              <Route path="/complaints/:id/edit" element={<EditComplaint />} />
            </>
            )}
            // Staff
          {
            getRole() === 3 && (<>
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/avatars" element={<Avatars />} />
              <Route path="/badge" element={<Badges />} />
              <Route path="/buttons" element={<Buttons />} />
              <Route path="/complaints" element={<Complaints />} />
              <Route path="/complaints/add" element={<AddComplaint />} />
              <Route path="/complaints/:id/edit" element={<EditComplaint />} />
            </>
            )}





          {/* Others Page */}
          <Route path="/profile" element={<UserProfiles />} />
          <Route path="/weather" element={<WeatherPage />} />
          <Route path="/help-info" element={<HelpInfoPage/>} />
          <Route path="/about-us" element={<AboutUsPage/>} />

          {/* Ui Elements */}
          
          <Route path="/soon" element={<Blank />} />

          {/* Forms */}
          <Route path="/form-elements" element={<FormElements />} />

         

          {/* Ui Elements */}

          <Route path="/images" element={<Images />} />
          <Route path="/videos" element={<Videos />} />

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