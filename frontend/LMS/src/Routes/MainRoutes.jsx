import Login from "@/pages/Auth/Login";
import Register from "@/pages/Auth/Register";
import Home from "@/pages/User/Home";
import React from "react";
import { Route, Routes } from "react-router-dom";
import { ProtectedRoutes } from "./ProtectedRoute";
import SingleCourse from "@/pages/User/SingleCourse";
import YourCourse from "@/pages/User/YourCourse";
import SinglePurchasedCourse from "@/pages/User/SinglePurchasedCourse";
import UserProfile from "@/pages/User/UserProfile";
import Dashboard from "@/pages/Admin/Dashboard";
import DashboardAnalytics from "@/pages/Admin/DashboardAnalytics";
import DashboardProducts from "@/pages/Admin/DashboardProducts";
import CreateModule from "@/pages/Admin/CreateModule";
import Quiz from "@/pages/User/Quiz";
import Cancel from "@/pages/Admin/Cancel";
import PaymentSuccess from "@/pages/Admin/PaymentSuccess";

const MainRoutes = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <ProtectedRoutes>
            <Home />
          </ProtectedRoutes>
        }
      />
      <Route
        path="/cancel"
        element={
          <ProtectedRoutes>
            <Cancel />
          </ProtectedRoutes>
        }
      />
      <Route
        path="/purchase"
        element={
          <ProtectedRoutes>
            <PaymentSuccess />
          </ProtectedRoutes>
        }
      />
      <Route
        path="/singleCourse/:id"
        element={
          <ProtectedRoutes>
            <SingleCourse />
          </ProtectedRoutes>
        }
      />
      <Route
        path="/YourCourse"
        element={
          <ProtectedRoutes>
            <YourCourse />
          </ProtectedRoutes>
        }
      />
      <Route
        path="/YourCourse/:id"
        element={
          <ProtectedRoutes>
            <SinglePurchasedCourse />
          </ProtectedRoutes>
        }
      />
      <Route
        path="/quiz/:id"
        element={
          <ProtectedRoutes>
            <Quiz />
          </ProtectedRoutes>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoutes>
            <UserProfile />
          </ProtectedRoutes>
        }
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoutes adminOnly={true}>
            <Dashboard />
          </ProtectedRoutes>
        }
      >
        <Route
          index
          element={
            <ProtectedRoutes adminOnly={true}>
              <DashboardAnalytics />
            </ProtectedRoutes>
          }
        />
        <Route
          path="dashboardProduct"
          element={
            <ProtectedRoutes adminOnly={true}>
              <DashboardProducts />
            </ProtectedRoutes>
          }
        />
        <Route
          path="CourseModule/:id"
          element={
            <ProtectedRoutes adminOnly={true}>
              <CreateModule />
            </ProtectedRoutes>
          }
        />
      </Route>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
};

export default MainRoutes;
