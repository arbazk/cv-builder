import { Suspense, lazy, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ConfigProvider, Spin } from "antd";
import { getToken } from "./api/client";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Home = lazy(() => import("./pages/Home"));
const Editor = lazy(() => import("./pages/Editor"));
const SharedCv = lazy(() => import("./pages/SharedCv"));

const Private = ({ children }: { children: ReactNode }) =>
  getToken() ? children : <Navigate to="/login" replace />;

export default function App() {
  return (
    <ConfigProvider theme={{ token: { colorPrimary: "#5b3fd6" } }}>
      <BrowserRouter>
        <Suspense fallback={<Spin className="page-spinner" size="large" />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/cv/:shareId" element={<SharedCv />} />
            <Route
              path="/"
              element={
                <Private>
                  <Home />
                </Private>
              }
            />
            <Route
              path="/edit/:templateId"
              element={
                <Private>
                  <Editor />
                </Private>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ConfigProvider>
  );
}
