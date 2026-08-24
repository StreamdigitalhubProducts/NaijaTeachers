import { createBrowserRouter } from "react-router";
import Layout from "./components/Layout";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import TeacherDashboard from "./pages/TeacherDashboard";
import ParentDashboard from "./pages/ParentDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import TeacherSearch from "./pages/TeacherSearch";
import TeacherProfile from "./pages/TeacherProfile";
import CourseMarketplace from "./pages/CourseMarketplace";
import CourseDetails from "./pages/CourseDetails";
import CoursePlayer from "./pages/CoursePlayer";
import CourseBuilder from "./pages/CourseBuilder";
import LiveSession from "./pages/LiveSession";
import Payments from "./pages/Payments";
import Withdrawals from "./pages/Withdrawals";
import About from "./pages/About";
import NotFound from "./pages/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: LandingPage },
      { path: "login", Component: Login },
      { path: "register", Component: Register },
      { path: "teacher-dashboard", Component: TeacherDashboard },
      { path: "parent-dashboard", Component: ParentDashboard },
      { path: "student-dashboard", Component: StudentDashboard },
      { path: "admin-dashboard", Component: AdminDashboard },
      { path: "find-teachers", Component: TeacherSearch },
      { path: "teacher/:id", Component: TeacherProfile },
      { path: "courses", Component: CourseMarketplace },
      { path: "course/:id", Component: CourseDetails },
      { path: "learn/:courseId", Component: CoursePlayer },
      { path: "create-course", Component: CourseBuilder },
      { path: "session/:id", Component: LiveSession },
      { path: "about", Component: About },
      { path: "payments", Component: Payments },
      { path: "withdrawals", Component: Withdrawals },
      { path: "*", Component: NotFound },
    ],
  },
]);
