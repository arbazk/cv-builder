import { useState } from "react";
import { Alert, Button, Spin } from "antd";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getOrder, messageOf, payTestOrder } from "../api/client";
import formatPrice from "../site/formatPrice";
import useLoad from "../utils/useLoad";
import useTitle from "../utils/useTitle";

// Stands in for the page of a real payment provider. The server refuses it in production.
export default function TestCheckout() {
  useTitle("Test checkout");
  const { orderId = "" } = useParams();
  const navigate = useNavigate();
  const { data: order, error } = useLoad(() => getOrder(orderId), orderId);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const pay = async () => {
    setBusy(true);
    try {
      await payTestOrder(orderId);
      navigate("/settings?paid=1", { replace: true });
    } catch (err) {
      setProblem(messageOf(err));
      setBusy(false);
    }
  };

  if (error) return <Alert type="error" message={error} />;
  if (!order) return <Spin className="page-spinner" size="large" />;
  return (
    <div className="narrow">
      <h1>Test checkout</h1>
      <Alert type="warning" showIcon message="This is a test. No card is needed and no money moves." />
      {problem && <Alert type="error" message={problem} />}
      <p>
        Pro for {order.days} days: <strong>{formatPrice(order)}</strong>
      </p>
      <div className="start-actions">
        <Button type="primary" disabled={order.status === "paid"} loading={busy} onClick={pay}>
          {order.status === "paid" ? "Already paid" : "Pay with test money"}
        </Button>
        <Link to="/pricing">Back</Link>
      </div>
    </div>
  );
}
