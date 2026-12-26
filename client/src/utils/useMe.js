import { useEffect, useState } from "react";
import { getMe } from "../api/client";

// Loads the signed-in user. "user" is null until it arrives.
export default function useMe() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    getMe()
      .then((data) => active && setUser(data))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, []);

  return { user, setUser, error };
}
