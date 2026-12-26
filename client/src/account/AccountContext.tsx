import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Alert, Button, Spin } from "antd";
import { plans, type Account, type Plan } from "shared";
import { getMe, messageOf } from "../api/client";

type Value = { account: Account; plan: Plan; refresh: () => Promise<Account | undefined> };

const AccountContext = createContext<Value | null>(null);

// The account and its plan, loaded once for all private pages. The server checks the plan as
// well. Here it only decides what is shown as locked.
export function AccountProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const loaded = await getMe();
      setAccount(loaded);
      setError(null);
      return loaded;
    } catch (err) {
      setError(messageOf(err));
    }
  }, []);
  useEffect(() => void refresh(), [refresh]);

  const value = useMemo(() => account && { account, plan: plans[account.plan], refresh }, [account, refresh]);
  // A failed refresh later on keeps the page, and whatever is being typed on it.
  if (value) return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
  if (error) return <Alert type="error" message={error} action={<Button onClick={refresh}>Try again</Button>} />;
  return <Spin className="page-spinner" size="large" />;
}

export function useAccount() {
  const value = useContext(AccountContext);
  if (!value) throw new Error("useAccount needs an AccountProvider around it");
  return value;
}
