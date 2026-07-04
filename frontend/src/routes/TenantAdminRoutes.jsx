import { Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "../pages/tenantadmin/Dashboard";
import Users from "../pages/tenantadmin/Users";
import Departments from "../pages/tenantadmin/Departments";
import AuditLogs from "../pages/tenantadmin/AuditLogs";
import Notifications from "../pages/tenantadmin/Notifications";
import Profile from "../pages/tenantadmin/Profile";
import Settings from "../pages/tenantadmin/Settings";

const TenantAdminRoutes = () => {
    return (
        <Routes>

            <Route
                index
                element={<Navigate to="dashboard" replace />}
            />

            <Route
                path="dashboard"
                element={<Dashboard />}
            />

            <Route
                path="users"
                element={<Users />}
            />

            <Route
                path="departments"
                element={<Departments />}
            />

            <Route
                path="auditlogs"
                element={<AuditLogs />}
            />

            <Route
                path="notifications"
                element={<Notifications />}
            />

            <Route
                path="profile"
                element={<Profile />}
            />

            <Route
                path="settings"
                element={<Settings />}
            />
            <Route
                path="settings/add-document"
                element={<Settings openModal="add-document" />}
            />
            <Route
                path="settings/edit-document"
                element={<Settings openModal="edit-document" />}
            />
            <Route
                path="settings/add-category"
                element={<Settings openModal="add-category" />}
            />
            <Route
                path="settings/edit-category"
                element={<Settings openModal="edit-category" />}
            />

            <Route
                path="*"
                element={<Navigate to="dashboard" replace />}
            />

        </Routes>
    );
};

export default TenantAdminRoutes;
