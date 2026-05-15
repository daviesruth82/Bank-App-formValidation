import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../page/Dashboard/css/DashboardStyle.css";
import { AuthContext } from "../context/AuthContext.jsx";
import { useDispatch, useSelector } from "react-redux";
import { transferFunds } from "../redux/usersSlice";
import "./css/ButtonStyle.css";

const DashBoardLeft = () => {
  const navigate = useNavigate();
  const { fromAccount, setFromAccount } = useContext(AuthContext);
  const currentUser = useSelector((state) => state.users.currentUser);
  const users = useSelector((state) => state.users.list);
  const dispatch = useDispatch();

  const user = users.find((u) => u.id == currentUser?.id) ?? currentUser;

  const [recipientInfo, setRecipientInfo] = useState({
    id: 0,
    fullName: "",
    account: "",
  });
  const [recipientAccountNumber, setRecipientAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [accountID, setAccountID] = useState("");

  const findUserbyAccountNumber = (accountNumber) => {
    const foundUser = users.find((u) =>
      u.accounts.some((account) => account.accountNumber === accountNumber),
    );

    if (!foundUser) return;

    const accountInfo = foundUser.accounts.find(
      (account) => account.accountNumber === accountNumber,
    );

    setRecipientInfo({
      id: foundUser.id,
      fullName: foundUser.fullName,
      account: accountInfo.name,
    });
  };

  const handleSendFunds = (e) => {
    e.preventDefault();

    if (!user) {
      alert("Please log in to send funds");
      return;
    }

    if (!fromAccount) {
      alert("Please select an account to send from");
      return;
    }

    const transferAmount = Number(amount);

    if (!transferAmount || transferAmount <= 0) {
      alert("Please enter a valid amount");
      return;
    }

    if (recipientAccountNumber.length !== 10) {
      alert("Recipient account number must be 10 digits");
      return;
    }

    dispatch(
      transferFunds({
        userID: user.id,
        senderAccountID: fromAccount.id,
        recipientAccountNumber,
        amount: transferAmount,
        memo,
      }),
    );
  };

  useEffect(() => {
    if (!user?.accounts?.length) return;

    const selected = user.accounts.find((account) => account.id == accountID);

    if (selected) {
      setFromAccount(selected);
      return;
    }

    const mainAccount = user.accounts[0];
    setAccountID(String(mainAccount.id));
    setFromAccount(mainAccount);
  }, [accountID, user?.accounts, setFromAccount]);

  useEffect(() => {
    if (user) {
      localStorage.setItem("loggedInUser", JSON.stringify(user));
    }
  }, [user]);

  useEffect(() => {
    if (recipientAccountNumber.length === 10) {
      findUserbyAccountNumber(recipientAccountNumber);
    } else if (recipientAccountNumber.length < 10) {
      setRecipientInfo({
        id: 0,
        fullName: "",
        account: "",
      });
    }
  }, [recipientAccountNumber, users]);

  return (
    <div className="Bank_Form_Wrapper_Left">
      <header>
        <h4>Send Funds</h4>
      </header>
      <form onSubmit={handleSendFunds}>
        <div className="SelectOption_ClassName_Container">
          <label>From Account</label>
          <select
            value={accountID}
            onChange={(e) => setAccountID(e.target.value)}
          >
            <option value="">Select Account</option>
            {user?.accounts?.map((item) => (
              <option value={item.id} key={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="Btn create_account_btn"
            onClick={() => navigate("/accounts")}
          >
            Create Account
          </button>
        </div>

        <div className="Inputs_className_Container">
          <label>Recipient Account Number</label>
          <input
            type="text"
            placeholder="Enter Account Number"
            value={recipientAccountNumber}
            onChange={(e) => setRecipientAccountNumber(e.target.value)}
          />
        </div>

        <div className="Inputs_className_Container">
          <label>Full Name</label>
          <input
            type="text"
            placeholder="Full Name"
            readOnly
            value={recipientInfo?.fullName}
          />
        </div>

        <div className="Inputs_className_Container">
          <label>Bank Name</label>
          <input
            type="text"
            placeholder="Bank Name"
            readOnly
            value={recipientInfo?.account}
          />
        </div>

        <div className="Inputs_className_Container">
          <label>Amount</label>
          <input
            type="number"
            placeholder="Amount"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <div className="TextArea_ClassName_Container">
          <label>Memo</label>
          <textarea
            placeholder="Rent, dinner, etc."
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
          />
        </div>

        <button type="submit" className="Btn Form_Btn">
          Send Fund
        </button>
      </form>
    </div>
  );
};

export default DashBoardLeft;
