import { useEffect, useState } from "react";
import { Button, Form, Input, message } from "antd";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import { getConfig, getToken, login, messageOf, setToken, type Credentials } from "../api/client";

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    getConfig()
      .then((config) => setDemo(config.demo))
      .catch(() => {});
  }, []);

  if (getToken()) return <Navigate to="/" replace />;

  const signIn = async (values: Credentials) => {
    setLoading(true);
    try {
      const { token } = await login(values);
      setToken(token);
      navigate("/");
    } catch (error) {
      message.error(messageOf(error));
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Log in to CV Builder">
      <Form layout="vertical" onFinish={signIn} requiredMark={false}>
        <Form.Item
          name="userName"
          label="Username"
          rules={[{ required: true, message: "Enter your username" }]}
        >
          <Input autoComplete="username" />
        </Form.Item>
        <Form.Item
          name="password"
          label="Password"
          rules={[{ required: true, message: "Enter your password" }]}
        >
          <Input.Password autoComplete="current-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block loading={loading}>
          Log in
        </Button>
      </Form>
      {demo && (
        <Button
          className="demo-button"
          block
          disabled={loading}
          onClick={() => signIn({ userName: "demo", password: "demo1234" })}
        >
          Open the demo account
        </Button>
      )}
      <p>
        New here? <Link to="/register">Create an account</Link>
      </p>
    </AuthCard>
  );
}
