import { useState } from "react";
import { Button, Form, Input, message } from "antd";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import { login, messageOf, register, startSession, type NewAccount } from "../api/client";
import nextPage from "../utils/nextPage";
import useTitle from "../utils/useTitle";

export default function Register() {
  useTitle("Create an account");
  const navigate = useNavigate();
  const { search } = useLocation();
  const [loading, setLoading] = useState(false);

  const createAccount = async ({ userName, email, password }: NewAccount) => {
    setLoading(true);
    try {
      await register({ userName, email, password });
      startSession(await login({ userName, password }));
      navigate(nextPage(search));
    } catch (error) {
      message.error(messageOf(error));
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Create an account">
      <Form layout="vertical" onFinish={createAccount} requiredMark={false}>
        <Form.Item
          name="userName"
          label="Username"
          rules={[{ required: true, whitespace: true, message: "Choose a username" }]}
        >
          <Input autoComplete="username" />
        </Form.Item>
        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: "Enter your email" },
            { type: "email", message: "Enter a valid email" },
          ]}
        >
          <Input autoComplete="email" />
        </Form.Item>
        <Form.Item
          name="password"
          label="Password"
          rules={[
            { required: true, message: "Choose a password" },
            { min: 8, message: "Use at least 8 characters" },
          ]}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        <Form.Item
          name="confirmPassword"
          label="Confirm password"
          dependencies={["password"]}
          rules={[
            { required: true, message: "Type the password again" },
            ({ getFieldValue }) => ({
              validator: (_, value) =>
                !value || getFieldValue("password") === value
                  ? Promise.resolve()
                  : Promise.reject(new Error("The passwords don't match")),
            }),
          ]}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block loading={loading}>
          Create account
        </Button>
      </Form>
      <p>
        Have an account? <Link to={`/login${search}`}>Log in</Link>
      </p>
    </AuthCard>
  );
}
