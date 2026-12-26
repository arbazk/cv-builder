import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { plans, type Pass } from "shared";
import { getConfig, getToken, messageOf, startCheckout, type Config } from "../api/client";
import { Questions } from "./Home";
import formatPrice from "./formatPrice";
import { pricingQuestions } from "./questions";

const { free, pro } = plans;
const ROWS: [string, string | number | boolean, string | number | boolean][] = [
  ["CVs", free.maxCvs, pro.maxCvs],
  ["Designs", free.templates.length, pro.templates.length],
  ["Live preview, fonts and section order", true, true],
  ["PDF with real text, and plain text", true, true],
  ["CV check and job match", true, true],
  ["All colours", free.colours, pro.colours],
  ["Word file", free.word, pro.word],
  ["Cover letter in the same design", free.letter, pro.letter],
  ["Share link", free.share, pro.share],
];
const cell = (value: string | number | boolean) =>
  typeof value === "boolean" ? (value ? "Yes" : "No") : value;

export default function Pricing() {
  const navigate = useNavigate();
  const [config, setConfig] = useState<Config | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getConfig()
      .then(setConfig)
      .catch((err) => setError(messageOf(err)));
  }, []);

  const buy = async (pass: Pass["id"]) => {
    if (!getToken()) return navigate("/register?next=/pricing");
    setBusy(true);
    setError(null);
    try {
      window.location.assign((await startCheckout(pass)).url);
    } catch (err) {
      setError(messageOf(err));
      setBusy(false);
    }
  };

  return (
    <div className="wrap">
      <h1>Pay once, for as long as your job search takes</h1>
      <p className="lead">Start free. If you need more, buy a pass. It does not renew.</p>
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
      {config?.provider === "test" && (
        <p className="notice">Test mode: checkout uses test money and nothing is charged.</p>
      )}
      <div className="plans">
        <section className="plan">
          <h2>Free</h2>
          <p className="price">{config ? formatPrice({ ...config.passes[0], amount: 0 }) : "Free"}</p>
          <p>One complete CV, ready to send.</p>
          <Link to="/register" className="button quiet">
            Start free
          </Link>
        </section>
        {config?.passes.map((pass) => (
          <section className="plan" key={pass.id}>
            <h2>Pro, {pass.name}</h2>
            <p className="price">{formatPrice(pass)}</p>
            <p>Everything in Pro for {pass.days} days. One payment.</p>
            {config.provider ? (
              <button type="button" className="button" disabled={busy} onClick={() => buy(pass.id)}>
                Get the {pass.name}
              </button>
            ) : (
              <p className="hint">Not on sale yet</p>
            )}
          </section>
        ))}
      </div>

      <h2>What you get</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Feature</th>
              <th scope="col">Free</th>
              <th scope="col">Pro</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([name, inFree, inPro]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{cell(inFree)}</td>
                <td>{cell(inPro)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Questions</h2>
      <Questions list={pricingQuestions} />
    </div>
  );
}
