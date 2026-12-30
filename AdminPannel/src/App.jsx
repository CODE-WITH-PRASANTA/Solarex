
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import MainLayout from "./Layout/MainLayout/MainLayout";

import Login from "./Component/Login/Login";
import AddPackage from "./Component/AddPackage/AddPackage";
import ManagePackage from "./Component/ManagePackage/ManagePackage";
import AddTeam from "./Component/Teammanagement/AddTeam";
import ManageTeam from "./Component/Teammanagement/ManageTeam";
import Addblog from "./Component/Addblog/Addblog";
import ManageBlog from "./Component/ManageBlog/ManageBlog";
import BlogCategory from "./Component/Addblog/BlogCategory";
import AddGallery from "./Component/Gallarymanagement/AddGallery";
import ManageGallery from "./Component/Gallarymanagement/ManageGallery";
import Settings from "./Component/Settings/Settings";
import Profile from "./Component/Profile/Profile";
import Dashboard from "./Component/Dashboard/Dashboard";
import Testimonials from "./Component/Testimonials/Testimonials";
import Enquiries from "./Component/Enquiries/Enquiries";
import Users from "./Component/Users/Users";
import Orders from "./Component/Orders/Orders";
import AddProduct from "./Component/Addproduct/Addproduct";
import ManageProduct from "./Component/ManageProduct/ManageProduct";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("sxa_token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Login */}
        <Route path="/login" element={<Login />} />

        {/* Redirect homepage */}
        <Route
          path="/"
          element={
            <Navigate
              to={
                localStorage.getItem("sxa_token")
                  ? "/admin/dashboard"
                  : "/login"
              }
              replace
            />
          }
        />

        {/* Protected Admin Layout */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          {/* Default route */}
          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          {/* Dashboard */}
          <Route path="dashboard" element={<Dashboard />} />

          {/* Package Management */}
          <Route path="package/add" element={<AddPackage />} />
          <Route path="package/manage" element={<ManagePackage />} />

          {/* Team Management */}
          <Route path="team/add" element={<AddTeam />} />
          <Route path="team/manage" element={<ManageTeam />} />
          <Route
            path="team-management"
            element={
              <Navigate to="/admin/team/manage" replace />
            }
          />

          {/* Blog Management */}
          <Route path="blog/add" element={<Addblog />} />
          <Route path="blog/manage" element={<ManageBlog />} />
          <Route path="blog/category" element={<BlogCategory />} />

          {/* Gallery Management */}
          <Route path="gallery/add" element={<AddGallery />} />
          <Route path="gallery/manage" element={<ManageGallery />} />
          <Route
            path="galaxy-management"
            element={
              <Navigate to="/admin/gallery/manage" replace />
            }
          />

          {/* Testimonials */}
          <Route
            path="testimonials"
            element={<Testimonials />}
          />

          {/* Enquiries */}
          <Route path="enquiries" element={<Enquiries />} />

          {/* Users */}
          <Route path="users" element={<Users />} />

          {/* Orders */}
          <Route path="orders" element={<Orders />} />

          {/* Profile */}
          <Route path="profile" element={<Profile />} />

          {/* Settings */}
          <Route path="settings" element={<Settings />} />

          {/* Product Management */}
          <Route path="product/add" element={<AddProduct />} />
          <Route path="product/manage" element={<ManageProduct />} />
        </Route>

        {/* Redirect unknown routes */}
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
