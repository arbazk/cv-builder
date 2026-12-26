import { useEffect, useState } from "react";
import { getMe, messageOf, type User } from "../api/client";

// Loads the signed-in user. "user" is null until it arrives.
export default function useMe() {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getMe()
      .then((data) => active && setUser(data))
      .catch((err) => active && setError(messageOf(err)));
    return () => {
      active = false;
    };
  }, []);

  return { user, setUser, error };
}
