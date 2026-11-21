import { createHashRouter } from "react-router";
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
import ResetPassword from "./pages/ResetPassword";
import Certificate from "./pages/Certificate";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Help from "./pages/Help";
import { guarded } from "./components/RequireAuth";
import RouteError from "./components/RouteError";

export const router = createHashRouter([
  {
    path: "/",
    Component: Layout,
    errorElement: <RouteError />,
    children: [
      { index: true, Component: LandingPage },
      { path: "login", Component: Login },
      { path: "register", Component: Register },
      { path: "reset-password", Component: ResetPassword },
      { path: "certificate/:id", Component: Certificate },
      { path: "teacher-dashboard", Component: guarded(TeacherDashboard, ["teacher"]) },
      { path: "parent-dashboard", Component: guarded(ParentDashboard, ["parent"]) },
      { path: "student-dashboard", Component: guarded(StudentDashboard, ["student"]) },
      { path: "admin-dashboard", Component: guarded(AdminDashboard, ["admin"]) },
      { path: "find-teachers", Component: TeacherSearch },
      { path: "teacher/:id", Component: TeacherProfile },
      { path: "courses", Component: CourseMarketplace },
      { path: "course/:id", Component: CourseDetails },
      { path: "learn/:courseId", Component: guarded(CoursePlayer) },
      { path: "create-course", Component: guarded(CourseBuilder, ["teacher"]) },
      { path: "session/:id", Component: guarded(LiveSession) },
      { path: "about", Component: About },
      { path: "terms", Component: Terms },
      { path: "privacy", Component: Privacy },
      { path: "help", Component: Help },
      { path: "payments", Component: guarded(Payments) },
      { path: "withdrawals", Component: guarded(Withdrawals, ["teacher"]) },
      { path: "*", Component: NotFound },
    ],
  },
]);
