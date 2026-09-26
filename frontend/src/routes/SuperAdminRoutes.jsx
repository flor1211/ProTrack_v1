import { Routes, Route, Navigate } from "react-router-dom";

import RoleGuard from "../components/auth/RoleGuard";

import Login from "../pages/superadmin/auth/Login";

import Dashboard from "../pages/superadmin/Dashboard";
import TenantList from "../pages/superadmin/tenants/TenantList";
import TenantDetails from "../pages/superadmin/tenants/TenantDetails";

import UserList from "../pages/superadmin/users/UserList";

import AuditLogs from "../pages/superadmin/AuditLogs";
import MyProfile from "../pages/superadmin/Profile";
import SuperAdminSettings from "../pages/superadmin/Settings"

const SupplierRoutes = () => {
    return (
        <Routes>

            {/* Auth */}

            <Route
                path="login"
                element={<Login />}
            />

            <Route
                index
                element={<Navigate to="dashboard" replace />}
            />

            <Route
                path="dashboard"
                element={
                    <RoleGuard allowedRoles={["SUPER_ADMIN"]}>
                        <Dashboard />
                    </RoleGuard>
                }
            />

            <Route
                path="tenants"
                element={
                    <RoleGuard allowedRoles={["SUPER_ADMIN"]}>
                        <TenantList />
                    </RoleGuard>
                }
            />

            <Route
                path="tenants/:tenantId"
                element={
                    <RoleGuard allowedRoles={["SUPER_ADMIN"]}>
                        <TenantDetails />
                    </RoleGuard>
                }
            />

            <Route
                path="users"
                element={
                    <RoleGuard allowedRoles={["SUPER_ADMIN"]}>
                        <UserList />
                    </RoleGuard>
                }
            />

            <Route
                path="logs"
                element={
                    <RoleGuard allowedRoles={["SUPER_ADMIN"]}>
                        <AuditLogs />
                    </RoleGuard>
                }
            />

            <Route
                path="profile"
                element={
                    <RoleGuard allowedRoles={["SUPER_ADMIN"]}>
                        <MyProfile />
                    </RoleGuard>
                }
            />

            <Route
                path="settings"
                element={
                    <RoleGuard allowedRoles={["SUPER_ADMIN"]}>
                        <SuperAdminSettings />
                    </RoleGuard>
                }
            />

        </Routes>
    );
};

export default SupplierRoutes;