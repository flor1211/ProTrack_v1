import { Navigate } from 'react-router-dom';
import { Routes, Route } from 'react-router-dom';

import RoleGuard from '../components/auth/RoleGuard';

import Dashboard from '../pages/tenantadmin/Dashboard';

import FiscalYearList from '../pages/tenantadmin/planning/FiscalYearList';
import FiscalYearDetails from '../pages/tenantadmin/planning/FiscalYearDetails';

import DepartmentList from '../pages/tenantadmin/departments/DepartmentList';
import DepartmentDetails from '../pages/tenantadmin/departments/DepartmentDetails';

import DepartmentBudgetList from '../pages/tenantadmin/planning/DepartmentBudgetList';
import DepartmentBudgetDetails from '../pages/tenantadmin/planning/DepartmentBudgetDetails';

import Users from '../pages/tenantadmin/users/UserList';
import AuditLogs from '../pages/audit/AuditLogsList';
import Notifications from '../pages/notification/Notifications';
import Profile from '../pages/tenantadmin/Profile';
import Settings from '../pages/tenantadmin/Settings';


const TenantAdminRoutes = () => {

    return (
        <Routes>

            <Route
                index
                element={
                    <Navigate to="dashboard" replace />
                }
            />

            <Route
                path="dashboard"
                element={
                    <RoleGuard
                        allowedRoles={["TENANT_ADMIN"]}
                    >
                        <Dashboard />

                    </RoleGuard>
                }
            />

            <Route
                path="users"
                element={
                    <RoleGuard
                        allowedRoles={["TENANT_ADMIN"]}
                    >
                        <Users />

                    </RoleGuard>
                }
            />

            <Route
                path="notifications"
                element={
                    <RoleGuard
                        allowedRoles={["TENANT_ADMIN"]}
                    >
                        <Notifications />

                    </RoleGuard>
                }
            />

            <Route
                path="profile"
                element={
                    <RoleGuard
                        allowedRoles={["TENANT_ADMIN"]}
                    >
                        <Profile />

                    </RoleGuard>
                }
            />

            <Route
                path="settings"
                element={
                    <RoleGuard
                        allowedRoles={["TENANT_ADMIN"]}
                    >
                        <Settings />

                    </RoleGuard>
                }
            />

            <Route
                path="settings/:section?"
                element={
                    <RoleGuard
                        allowedRoles={["TENANT_ADMIN"]}
                    >
                        <Settings />

                    </RoleGuard>
                }
            />

            <Route
                path="fy"
                element={
                    <RoleGuard
                        allowedRoles={["TENANT_ADMIN"]}
                    >
                        <FiscalYearList />

                    </RoleGuard>
                }
            />

            <Route
                path="fy/:id"
                element={
                    <RoleGuard
                        allowedRoles={["TENANT_ADMIN"]}
                    >
                        <FiscalYearDetails />

                    </RoleGuard>
                }
            />

            <Route
                path="departments"
                element={
                    <RoleGuard
                        allowedRoles={["TENANT_ADMIN"]}
                    >
                        <DepartmentList />

                    </RoleGuard>
                }
            />

            <Route
                path="departments/:id"
                element={
                    <RoleGuard
                        allowedRoles={["TENANT_ADMIN"]}
                    >
                        <DepartmentDetails />

                    </RoleGuard>
                }
            />

            <Route
                path="budgets"
                element={
                    <RoleGuard
                        allowedRoles={["TENANT_ADMIN"]}
                    >
                        <DepartmentBudgetList />

                    </RoleGuard>
                }
            />

            <Route
                path="budgets/:id"
                element={
                    <RoleGuard
                        allowedRoles={["TENANT_ADMIN"]}
                    >
                        <DepartmentBudgetDetails />

                    </RoleGuard>
                }
            />

            <Route
                path="logs"
                element={
                    <RoleGuard
                        allowedRoles={["TENANT_ADMIN"]}
                    >
                        <AuditLogs />

                    </RoleGuard>
                }
            />

            <Route
                path="notifications"
                element={
                    <RoleGuard allowedRoles={["TENANT_ADMIN"]}>
                        <Notifications />
                    </RoleGuard>
                }
            />


        </Routes >
    );

};

export default TenantAdminRoutes;