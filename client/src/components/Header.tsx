import { Link, useNavigate } from "react-router-dom";
import { Button } from "antd";
import { ProTag } from "../account/Upgrade";
import { useAccount } from "../account/AccountContext";
import { endSession } from "../api/client";

export default function Header() {
  const navigate = useNavigate();
  const { account } = useAccount();
  const logOut = () => {
    endSession();
    navigate("/login");
  };

  return (
    <header className="header">
      <Link to="/dashboard" className="brand">
        CV Builder
      </Link>
      <nav className="header-user" aria-label="Account">
        {account.plan === "pro" ? <ProTag /> : <Link to="/pricing">Get Pro</Link>}
        <Link to="/settings" title={account.userName}>
          Account
        </Link>
        <Button size="small" onClick={logOut}>
          Log out
        </Button>
      </nav>
    </header>
  );
}
