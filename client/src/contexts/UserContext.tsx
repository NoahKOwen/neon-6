import { createContext, useContext } from "react";

export type User = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  token: string;
};

export const UserContext = createContext<User | null>(null);

export const useUser = () => {
  const user = useContext(UserContext);
  if (!user) throw new Error("useUser must be used within a UserProvider");
  return user;
};
