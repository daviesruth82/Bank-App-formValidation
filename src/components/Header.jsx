import React from "react";
import "./css/HeaderStyle.css";
import Button from "./Button";
import { IoMenu } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/usersSlice";

const Header = () => {
  const user = useSelector((state) => state.users.currentUser);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleAuthClick = () => {
    if (user) {
      dispatch(logout());
      localStorage.removeItem("loggedInUser");
    }
    navigate("/");
  };

  return (
    <header className="header_Container">
      <article className="Header_Wrapper">
        <h3>
          Eflex <span>Bank App</span>
        </h3>

        <div className="Header_Wrapper_Right">
          <div className="header_Profile_Holder">
            <div className="Header_Profile">{user?.fullName?.[0] || "U"}</div>

            <h5>{user?.fullName || "User"}</h5>
          </div>

          <button className="Btn Header_Btn" onClick={handleAuthClick}>
            {user ? "Log out" : "Login"}
          </button>

          <div className="Header_Mobile_Toggle">
            <IoMenu className="Icon" />
          </div>
        </div>
      </article>
    </header>
  );
};

export default Header;
