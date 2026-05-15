import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import "./css/DashboardStyle.css";
import Header from "../../components/Header";
import DashBoardLeft from "../../components/DashBoardLeft";
import DashBoardRight from "../../components/DashBoardRight";
import { restoreSession } from "../../redux/usersSlice";

const DashBoard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.users.currentUser);

  useEffect(() => {
    if (currentUser) return;

    const stored = localStorage.getItem("loggedInUser");
    if (stored) {
      dispatch(restoreSession(JSON.parse(stored)));
      return;
    }

    navigate("/");
  }, [currentUser, dispatch, navigate]);

  return (
    <div className="Container">
      <Header />
      <section className="Bank_Form_Container">
        <article className="Bank_Form_Wrapper">
          <DashBoardLeft />
          <DashBoardRight />
        </article>
      </section>
    </div>
  );
};

export default DashBoard;
