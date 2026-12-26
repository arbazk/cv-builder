import { Link } from "react-router-dom";
import useTitle from "../utils/useTitle";

export default function NotFound() {
  useTitle("Page not found");
  return (
    <main className="page">
      <h1>This page does not exist</h1>
      <p>
        Go to <Link to="/">the home page</Link> or <Link to="/dashboard">your CVs</Link>.
      </p>
    </main>
  );
}
