import { Suspense, lazy } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { ConfigProvider, Spin } from "antd";
import { AccountProvider } from "./account/AccountContext";
import { UpgradeProvider } from "./account/Upgrade";
import { getToken } from "./api/client";
import Header from "./components/Header";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Editor = lazy(() => import("./pages/Editor"));
const Settings = lazy(() => import("./pages/Settings"));
const TestCheckout = lazy(() => import("./pages/TestCheckout"));
const SharedCv = lazy(() => import("./pages/SharedCv"));
const NotFound = lazy(() => import("./pages/NotFound"));

const loading = <Spin className="page-spinner" size="large" />;

// Pages for people who are logged in. After logging in they come back to where they were going.
function Private() {
  const { pathname } = useLocation();
  if (!getToken()) return <Navigate to={`/login?next=${encodeURIComponent(pathname)}`} replace />;
  return (
    <AccountProvider>
      <UpgradeProvider>
        <Header />
        <main className="page">
          <Suspense fallback={loading}>
            <Outlet />
          </Suspense>
        </main>
      </UpgradeProvider>
    </AccountProvider>
  );
}

// Private and personal pages. server/serveSite.ts has the same list, to tell them from a 404.
export default function AppPages() {
  return (
    <ConfigProvider theme={{ token: { colorPrimary: "#5b3fd6" } }}>
      <Suspense fallback={loading}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cv/:shareId" element={<SharedCv />} />
          <Route element={<Private />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/edit/:cvId" element={<Editor />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/checkout/test/:orderId" element={<TestCheckout />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ConfigProvider>
  );
}
