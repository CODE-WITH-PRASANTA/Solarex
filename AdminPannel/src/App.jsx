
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
            element={<Navigate to="package/add" replace />}
          />

           <Route
            path="/admin/dashboard"
            element={<Dashboard/>}
          />

          {/* Add Package */}
          <Route
            path="package/add"
            element={<AddPackage/>}
          />
          <Route
            path="package/manage"
            element={<ManagePackage/>}
          />
            <Route
            path="/admin/team-management"
            element={<Teammanagement/>}
          />


          <Route path="/admin/blog/add"
            element={<Addblog/>}
          />

             <Route path="/admin/blog/manage"
            element={<ManageBlog/>}
          />

           <Route path="/admin/galaxy-management"
            element={<Gallarymanagement/>}

          />

            <Route path="/admin/profile"
            element={<Profile/>}
          />
          <Route path="/admin/settings" element={<Settings/>} />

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
