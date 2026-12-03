
import React from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import MainLayout from "./Layout/MainLayout/MainLayout";

const Page = ({ title }) => (
  <div style={{ padding: "30px" }}>
    <h1>{title}</h1>
    <p>Welcome to Solarex Admin Panel.</p>
  </div>
);

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/admin/dashboard" replace />}
        />

        <Route path="/admin" element={<MainLayout />}>
          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route path="dashboard" element={<Page title="Dashboard" />} />
          <Route path="residential" element={<Page title="Residential" />} />
          <Route path="commercial" element={<Page title="Commercial" />} />
          <Route path="packages" element={<Page title="Packages" />} />
          <Route path="enquiries" element={<Page title="Enquiries" />} />
          <Route path="users" element={<Page title="Users" />} />
          <Route path="reports" element={<Page title="Reports" />} />
          <Route path="profile" element={<Page title="Profile" />} />
          <Route path="settings" element={<Page title="Settings" />} />
        </Route>

        <Route
          path="*"
          element={<Navigate to="/admin/dashboard" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
