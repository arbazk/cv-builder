import { Link, useNavigate } from "react-router-dom";
import { Button } from "antd";
import { endSession, getUserName } from "../api/client";

export default function Header() {
  const navigate = useNavigate();
  const logOut = () => {
    endSession();
    navigate("/login");
  };

  return (
    <header className="header">
      <Link to="/" className="brand">
        CV Builder
      </Link>
      <div className="header-user">
        <span>{getUserName()}</span>
        <Button size="small" onClick={logOut}>
          Log out
        </Button>
      </div>
    </header>
  );
}
