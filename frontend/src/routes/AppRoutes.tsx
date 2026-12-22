import { Route, Routes } from "react-router";
import { AuthLayout } from "../layouts/AuthLayout";
import { MainLayout } from "../layouts/MainLayout";
import { Landing } from "../pages/Landing";
import { SignIn } from "../pages/SignIn";
import { Onboarding } from "../pages/Onboarding";
import { Home } from "../pages/Home";
import { Trending } from "../pages/Trending";
import { Category } from "../pages/Category";
import { Article } from "../pages/Article";
import { Bookmarks } from "../pages/Bookmarks";
import { Likes } from "../pages/Likes";
import { Profile } from "../pages/Profile";
import { Settings } from "../pages/Settings";
import { NotFound } from "../pages/NotFound";
import { GuestRoute } from "./GuestRoute";
import { OnboardingRoute } from "./OnboardingRoute";
import { ProtectedRoute } from "./ProtectedRoute";
import { SessionBoundary } from "./SessionBoundary";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route element={<SessionBoundary />}>
        <Route element={<AuthLayout />}>
          <Route element={<GuestRoute />}>
            <Route path="signin" element={<SignIn />} />
          </Route>
          <Route element={<OnboardingRoute />}>
            <Route path="onboarding" element={<Onboarding />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="home" element={<Home />} />
            <Route path="trending" element={<Trending />} />
            <Route path="category/:category" element={<Category />} />
            <Route path="article/:articleId" element={<Article />} />
            <Route path="bookmarks" element={<Bookmarks />} />
            <Route path="likes" element={<Likes />} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
