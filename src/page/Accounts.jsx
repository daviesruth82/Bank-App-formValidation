import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Header from "../components/Header";
import {
  addAccount,
  updateAccount,
  restoreSession,
  MAX_TOTAL_BALANCE,
  getUsedFromLimit,
  getRemainingFromLimit,
} from "../redux/usersSlice";
import "../page/Dashboard/css/DashboardStyle.css";
import "./Accounts.css";

const buildAccountSchema = (remainingBalance) =>
  z.object({
    name: z.string().min(2, "Account name must be at least 2 characters"),
    initialBalance: z.coerce
      .number({ invalid_type_error: "Enter a valid amount" })
      .min(0, "Amount cannot be negative")
      .max(
        remainingBalance,
        remainingBalance <= 0
          ? `Total balance limit of ₦${MAX_TOTAL_BALANCE.toLocaleString()} reached`
          : `Amount cannot exceed ₦${remainingBalance.toLocaleString()} remaining`,
      ),
  });

const updateAccountSchema = z.object({
  name: z.string().min(2, "Account name must be at least 2 characters"),
});

const generateAccountNumber = () =>
  Math.floor(1000000000 + Math.random() * 9000000000).toString();

const AddAccountForm = ({ userId, remainingFromLimit }) => {
  const dispatch = useDispatch();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(buildAccountSchema(remainingFromLimit)),
    defaultValues: { name: "", initialBalance: 0 },
  });

  const onSubmit = handleSubmit((data) => {
    if (data.initialBalance > remainingFromLimit) {
      alert(
        `Total balance across all accounts cannot exceed ₦${MAX_TOTAL_BALANCE.toLocaleString()}. You have ₦${remainingFromLimit.toLocaleString()} remaining.`,
      );
      return;
    }

    dispatch(
      addAccount({
        userId,
        name: data.name,
        initialBalance: data.initialBalance,
        accountNumber: generateAccountNumber(),
      }),
    );

    alert("Account added successfully");
    reset({ name: "", initialBalance: 0 });
  });

  return (
    <form onSubmit={onSubmit}>
      <div className="Inputs_className_Container">
        <label htmlFor="name">Account Name</label>
        <input
          id="name"
          type="text"
          placeholder="e.g. Savings Account"
          {...register("name")}
        />
        {errors.name && (
          <span className="form_error">{errors.name.message}</span>
        )}
      </div>

      <div className="Inputs_className_Container">
        <label htmlFor="initialBalance">Initial Amount (₦)</label>
        <input
          id="initialBalance"
          type="number"
          min="0"
          max={remainingFromLimit}
          placeholder={`Max ₦${remainingFromLimit.toLocaleString()} remaining`}
          {...register("initialBalance")}
        />
        {errors.initialBalance && (
          <span className="form_error">{errors.initialBalance.message}</span>
        )}
      </div>

      <button type="submit" className="Btn Form_Btn">
        Add Account
      </button>
    </form>
  );
};

const Accounts = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.users.currentUser);
  const users = useSelector((state) => state.users.list);

  const user = users.find((u) => u.id == currentUser?.id) ?? currentUser;

  const usedFromLimit = getUsedFromLimit(user?.accounts);
  const remainingFromLimit = getRemainingFromLimit(user?.accounts);

  const [editingAccountId, setEditingAccountId] = useState(null);

  const {
    register: registerUpdate,
    handleSubmit: handleUpdateSubmit,
    reset: resetUpdate,
    formState: { errors: updateErrors },
  } = useForm({
    resolver: zodResolver(updateAccountSchema),
  });

  useEffect(() => {
    if (currentUser) return;

    const stored = localStorage.getItem("loggedInUser");
    if (stored) {
      dispatch(restoreSession(JSON.parse(stored)));
      return;
    }

    navigate("/");
  }, [currentUser, dispatch, navigate]);

  useEffect(() => {
    if (user && currentUser?.id === user.id) {
      localStorage.setItem("loggedInUser", JSON.stringify(user));
    }
  }, [user, currentUser]);

  const startEditing = (account) => {
    setEditingAccountId(account.id);
    resetUpdate({ name: account.name });
  };

  const cancelEditing = () => {
    setEditingAccountId(null);
    resetUpdate({ name: "" });
  };

  const onUpdateAccount = handleUpdateSubmit((data) => {
    if (!user || !editingAccountId) return;

    dispatch(
      updateAccount({
        userId: user.id,
        accountId: editingAccountId,
        name: data.name,
      }),
    );

    alert("Account updated successfully");
    cancelEditing();
  });

  if (!user) {
    return null;
  }

  return (
    <div className="Container">
      <Header />
      <section className="Bank_Form_Container accounts_page">
        <article className="Bank_Form_Wrapper accounts_wrapper">
          <div className="Bank_Form_Wrapper_Left accounts_form_panel">
            <header>
              <h4>{editingAccountId ? "Update Account" : "Add New Account"}</h4>
              {!editingAccountId && (
                <p className="accounts_quota">
                  Total limit: ₦{MAX_TOTAL_BALANCE.toLocaleString()} | Used: ₦
                  {usedFromLimit.toLocaleString()} | Remaining: ₦
                  {remainingFromLimit.toLocaleString()}
                </p>
              )}
            </header>

            {editingAccountId ? (
              <form onSubmit={onUpdateAccount}>
                <div className="Inputs_className_Container">
                  <label htmlFor="updateName">Account Name</label>
                  <input
                    id="updateName"
                    type="text"
                    placeholder="e.g. Savings Account"
                    {...registerUpdate("name")}
                  />
                  {updateErrors.name && (
                    <span className="form_error">
                      {updateErrors.name.message}
                    </span>
                  )}
                </div>

                <div className="accounts_form_actions">
                  <button type="submit" className="Btn Form_Btn">
                    Save Changes
                  </button>
                  <button
                    type="button"
                    className="Btn accounts_cancel_btn"
                    onClick={cancelEditing}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <AddAccountForm
                key={remainingFromLimit}
                userId={user.id}
                remainingFromLimit={remainingFromLimit}
              />
            )}
          </div>

          <div className="accounts_list_panel">
            <header>
              <h4>Your Accounts ({user.accounts.length})</h4>
            </header>

            <div className="accounts_list">
              {user.accounts.map((account) => (
                <article className="account_card" key={account.id}>
                  <div className="account_card_info">
                    <h5>{account.name}</h5>
                    <p className="account_number">{account.accountNumber}</p>
                    <p className="account_balance">
                      ₦{Number(account.balance ?? 0).toLocaleString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="Btn accounts_edit_btn"
                    onClick={() => startEditing(account)}
                  >
                    Edit
                  </button>
                </article>
              ))}
            </div>

            <button
              type="button"
              className="Btn accounts_back_btn"
              onClick={() => navigate("/dashboard")}
            >
              Back to Dashboard
            </button>
          </div>
        </article>
      </section>
    </div>
  );
};

export default Accounts;
