import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "antd";
import { clearToken } from "../api/client";

export default function Header({ userName }) {
  const navigate = useNavigate();
  const logOut = () => {
    clearToken();
    navigate("/login");
  };

  return (
    <header className="header">
      <Link to="/" className="brand">
        CV Builder
      </Link>
      <div className="header-user">
        <span>{userName}</span>
        <Button size="small" onClick={logOut}>
          Log out
        </Button>
      </div>
    </header>
  );
}
