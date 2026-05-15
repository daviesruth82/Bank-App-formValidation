import { createContext, useState } from "react";

export const AuthContext = createContext();

const AuthProvider = ({ children }) => {
  const [fromAccount, setFromAccount] = useState(null);

  return (
    <AuthContext.Provider
      value={{ fromAccount, setFromAccount }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;




