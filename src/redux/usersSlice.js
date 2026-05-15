import { createSlice } from "@reduxjs/toolkit";

export const MAX_TOTAL_BALANCE = 500000;

const getTotalBalance = (accounts = []) =>
  accounts.reduce((sum, account) => sum + Number(account.balance ?? 0), 0);


const getUsedFromLimit = (accounts = []) =>
  accounts
    .slice(1)
    .reduce((sum, account) => sum + Number(account.balance ?? 0), 0);


const getRemainingFromLimit = (accounts = []) =>
  Math.max(0, MAX_TOTAL_BALANCE - getUsedFromLimit(accounts));

const syncCurrentUser = (state, user) => {
  if (state.currentUser?.id == user.id) {
    state.currentUser = user;
  }
};

const initialState = {
  list: [],
  currentUser: null,
  error: null,
};

const usersSlice = createSlice({
  name: "users",

  initialState,

  reducers: {
    clearError: (state) => {
      state.error = null;
    },

    restoreSession: (state, action) => {
      const index = state.list.findIndex((u) => u.id == action.payload.id);

      if (index === -1) {
        state.list.push(action.payload);
        state.currentUser = state.list[state.list.length - 1];
      } else {
        state.list[index] = action.payload;
        state.currentUser = state.list[index];
      }
    },

    login: (state, action) => {
      const { email, password } = action.payload;
      state.error = null;

      const user = state.list.find((u) => u.email === email);

      if (!user) {
        state.error = "User not found";
        return;
      }

      if (user.password !== password) {
        state.error = "Incorrect password";
        return;
      }

      state.currentUser = user;
    },

    logout: (state) => {
      state.currentUser = null;
      state.error = null;
    },

    signUp: (state, action) => {
      const { fullName, email, password, accountNumber } = action.payload;

      const newUser = {
        id: Date.now(),
        fullName,
        email,
        password,
        accounts: [
          {
            id: Date.now(),
            name: "Main Account",
            accountNumber,
            balance: MAX_TOTAL_BALANCE,
          },
        ],
        transactions: [],
      };

      state.list.push(newUser);
    },

    transferFunds: (state, action) => {
      const { userID, senderAccountID, recipientAccountNumber, amount, memo } =
        action.payload;

      const sender = state.list.find((user) => user.id == userID);

      if (!sender) {
        alert("Sender not found. Please log in again.");
        return;
      }

      const senderAccount = sender.accounts.find(
        (account) => account.id == senderAccountID,
      );

      if (!senderAccount) {
        alert("Sender account not found");
        return;
      }

      if (senderAccount.balance < amount) {
        alert("Insufficient balance");
        return;
      }

      const recipient = state.list.find((user) =>
        user.accounts.some(
          (account) => account.accountNumber === recipientAccountNumber,
        ),
      );

      if (!recipient) {
        alert("Recipient not found");
        return;
      }

      const recipientAccount = recipient.accounts.find(
        (account) => account.accountNumber === recipientAccountNumber,
      );

      if (!recipientAccount) {
        alert("Recipient account not found");
        return;
      }

      if (senderAccount.accountNumber === recipientAccountNumber) {
        alert("Cannot transfer to the same account");
        return;
      }

      senderAccount.balance -= amount;
      recipientAccount.balance += amount;

      sender.transactions.push({
        id: Date.now(),
        type: "debit",
        amount,
        memo,
        date: new Date().toISOString(),
      });

      recipient.transactions.push({
        id: Date.now() + 1,
        type: "credit",
        amount,
        memo,
        date: new Date().toISOString(),
      });

      syncCurrentUser(state, sender);

      if (recipient.id != sender.id) {
        const recipientInList = state.list.find((u) => u.id == recipient.id);
        if (recipientInList) syncCurrentUser(state, recipientInList);
      }

      alert("Funds transferred successfully");
    },

    addAccount: (state, action) => {
      const { userId, name, initialBalance, accountNumber } = action.payload;
      const balance = Number(initialBalance);

      if (!Number.isFinite(balance) || balance < 0) {
        alert("Enter a valid initial amount");
        return;
      }

      let user = state.list.find((u) => u.id == userId);

      if (!user && state.currentUser?.id == userId) {
        state.list.push(state.currentUser);
        user = state.currentUser;
      }

      if (!user) {
        alert("User not found. Please log in again.");
        return;
      }

      const remaining = getRemainingFromLimit(user.accounts);

      if (balance > remaining) {
        alert(
          `Total balance across all accounts cannot exceed ₦${MAX_TOTAL_BALANCE.toLocaleString()}. You can add up to ₦${remaining.toLocaleString()} more.`,
        );
        return;
      }

      const mainAccount = user.accounts[0];
      if (mainAccount && Number(mainAccount.balance) >= balance) {
        mainAccount.balance -= balance;
      }

      const newAccount = {
        id: Date.now(),
        name,
        accountNumber,
        balance,
      };

      user.accounts.push(newAccount);
      syncCurrentUser(state, user);
    },

    updateAccount: (state, action) => {
      const { userId, accountId, name } = action.payload;

      const user = state.list.find((u) => u.id == userId);

      if (!user) {
        alert("User not found");
        return;
      }

      const account = user.accounts.find((a) => a.id == accountId);

      if (!account) {
        alert("Account not found");
        return;
      }

      account.name = name;
      syncCurrentUser(state, user);
    },
  },
});

export const {
  clearError,
  restoreSession,
  login,
  logout,
  signUp,
  transferFunds,
  addAccount,
  updateAccount,
} = usersSlice.actions;

export { getTotalBalance, getUsedFromLimit, getRemainingFromLimit };

export default usersSlice.reducer;
