import { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import SitePage from "./site/SitePage";
import pages from "./site/pages";

// The public pages load at once. The app itself, with its component library, loads when needed.
const AppPages = lazy(() => import("./AppPages"));

export default function App() {
  return (
    <Suspense fallback={<div className="page-loading" role="status">Loading...</div>}>
      <Routes>
        {pages.map((page) => (
          <Route key={page.path} path={page.path} element={<SitePage page={page} />} />
        ))}
        <Route path="*" element={<AppPages />} />
      </Routes>
    </Suspense>
  );
}
