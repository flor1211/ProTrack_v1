import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/tenantadmin/auth/TenantAdminLogin";
import ForgotPassword from "../pages/tenantadmin/auth/TenantAdminForgotPassword";
import ResetPassword from "../pages/tenantadmin/auth/TenantAdminResetPassword";
import PasswordResetSuccess from "../pages/tenantadmin/auth/TenantAdminPasswordResetSuccess";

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

            <Route index element={<Navigate to="dashboard" replace />} />

            {/* Auth */}
            <Route path="login" element={<Login />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="reset-password" element={<ResetPassword />} />
            <Route path="password-reset-success" element={<PasswordResetSuccess />} />

            {/* Dashboard & app pages */}
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="users" element={<Users />} />
            <Route path="departments" element={<Departments />} />
            <Route path="auditlogs" element={<AuditLogs />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings" element={<Settings />} />

        </Routes>
    );
};

export default TenantAdminRoutes;