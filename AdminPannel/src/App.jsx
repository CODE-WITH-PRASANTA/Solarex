
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import MainLayout from "./Layout/MainLayout/MainLayout";

import AddPackage from "./Component/AddPackage/AddPackage";
import ManagePackage from "./Component/ManagePackage/ManagePackage";
import Teammanagement from "./Component/Teammanagement/Teammanagement";
import Addblog from "./Component/Addblog/Addblog";
import Gallarymanagement from "./Component/Gallarymanagement/Gallarymanagement";
import ManageBlog from "./Component/ManageBlog/ManageBlog";
import Settings from "./Component/Settings/Settings";
import Profile from "./Component/Profile/Profile";
import Dashboard from "./Component/Dashboard/Dashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Redirect homepage */}
        <Route
          path="/"
          element={<Navigate to="/admin/dashboard" replace />}
        />

        {/* Admin Layout */}
        <Route path="/admin" element={<MainLayout />}>

          {/* Default route */}
          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          {/* Dashboard */}
          <Route
            path="dashboard"
            element={<Dashboard />}
          />

          {/* Package Management */}
          <Route
            path="package/add"
            element={<AddPackage />}
          />

          <Route
            path="package/manage"
            element={<ManagePackage />}
          />

          {/* Product Management */}
         

          {/* Team Management */}
          <Route
            path="team-management"
            element={<Teammanagement />}
          />

          {/* Blog Management */}
          <Route
            path="blog/add"
            element={<Addblog />}
          />

          <Route
            path="blog/manage"
            element={<ManageBlog />}
          />

          {/* Gallery Management */}
          <Route
            path="galaxy-management"
            element={<Gallarymanagement />}
          />

          {/* Profile */}
          <Route
            path="profile"
            element={<Profile />}
          />

          {/* Settings */}
          <Route
            path="settings"
            element={<Settings />}
          />

        </Route>

        {/* Redirect unknown routes */}
        <Route
          path="*"
          element={<Navigate to="/admin/package/add" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
