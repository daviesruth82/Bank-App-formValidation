import React from "react";
import { useContext, useState, useEffect } from "react";
import { AuthContext } from "../context/AuthContext.jsx";
import { useSelector } from "react-redux";

const DashBoardRight = () => {
  const { fromAccount } = useContext(AuthContext);
  const currentUser = useSelector((state) => state.users.currentUser);
  const users = useSelector((state) => state.users.list);
  const [transactions, setTransactions] = useState([]);

  const user = users.find((u) => u.id == currentUser?.id) ?? currentUser;

  const totalBalance =
    user?.accounts?.reduce((sum, acc) => sum + acc.balance, 0) ?? 0;

  const selectedAccount = user?.accounts?.find(
    (acc) => acc.id == fromAccount?.id,
  );

  useEffect(() => {
    const accountData = users.find((e) => e.id == user?.id) || null;
    setTransactions(accountData?.transactions || []);
  }, [users, user]);

  return (
    <div className="Bank_Form_Wrapper_Right">
      <div className="Bank_Form_Wrapper_Right_Top">
        <article className="Bank_Content_Wrapper_Right_Top">
          <p>Total Available Balance</p>
          <h2>&#8358; {totalBalance.toLocaleString()}</h2>
          {selectedAccount && (
            <p className="selected_account_balance">
              {selectedAccount.name}: &#8358;{" "}
              {selectedAccount.balance.toLocaleString()}
            </p>
          )}
          <span>Across {user?.accounts?.length ?? 0} Accounts</span>
        </article>
      </div>
      <div className="Bank_Form_Wrapper_Right_Bottom">
        <p>Transactions History</p>

        {transactions?.map((transaction, index) => (
          <div
            className="Bank_Content_Wrapper_Right_Bottom_Transaction"
            key={index}
          >
            <span>{transaction.type === "debit" ? "Debit:" : "Credit:"}</span>
            <span>
              {transaction.type === "debit" ? "-" : "+"} &#8358;{" "}
              {transaction.amount.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashBoardRight;
