
// import { Routes, Route, Navigate } from "react-router-dom";

// import Login from "../pages/tenantadmin/auth/TenantAdminLogin";
// import ForgotPassword from "../pages/tenantadmin/auth/TenantAdminForgotPassword";
// import ResetPassword from "../pages/tenantadmin/auth/TenantAdminResetPassword";
// import PasswordResetSuccess from "../pages/tenantadmin/auth/TenantAdminPasswordResetSuccess";

// import Dashboard from "../pages/tenantadmin/Dashboard";
// import Users from "../pages/tenantadmin/Users";
// import Departments from "../pages/tenantadmin/Departments";
// import AuditLogs from "../pages/tenantadmin/AuditLogs";
// import Notifications from "../pages/tenantadmin/Notifications";
// import Profile from "../pages/tenantadmin/Profile";
// import Settings from "../pages/tenantadmin/Settings";

// const TenantAdminRoutes = () => {
//     return (
//         <Routes>

//             <Route index element={<Navigate to="dashboard" replace />} />

//             {/* Auth */}
//             <Route path="login" element={<Login />} />
//             <Route path="forgot-password" element={<ForgotPassword />} />
//             <Route path="reset-password" element={<ResetPassword />} />
//             <Route path="password-reset-success" element={<PasswordResetSuccess />} />

//             {/* Dashboard & app pages */}
//             <Route path="dashboard" element={<Dashboard />} />
//             <Route path="users" element={<Users />} />
//             <Route path="departments" element={<Departments />} />
//             <Route path="auditlogs" element={<AuditLogs />} />
//             <Route path="notifications" element={<Notifications />} />
//             <Route path="profile" element={<Profile />} />
//             <Route path="settings" element={<Settings />} />

//         </Routes>
//     );
// };

// export default TenantAdminRoutes;


// import Dashboard from "../pages/tenantadmin/Dashboard";
// import Users from "../pages/tenantadmin/Users";
// import Departments from "../pages/tenantadmin/Departments";
// import AuditLogs from "../pages/tenantadmin/AuditLogs";
// import Notifications from "../pages/tenantadmin/Notifications";
// import Profile from "../pages/tenantadmin/Profile";
// import Settings from "../pages/tenantadmin/Settings";


import { Navigate } from 'react-router-dom';
import { Routes, Route } from 'react-router-dom';

import RoleGuard from '../components/auth/RoleGuard';

import Dashboard from '../pages/tenantadmin/Dashboard';
import Users from '../pages/tenantadmin/Users';
import AuditLogs from '../pages/tenantadmin/AuditLogs';
import Notifications from '../pages/tenantadmin/Notifications';
import Profile from '../pages/tenantadmin/Profile';
import Settings from '../pages/tenantadmin/Settings';
import FiscalYearList from '../pages/tenantadmin/planning/FiscalYearList';
import FiscalYearDetails from '../pages/tenantadmin/planning/FiscalYearDetails';

import DepartmentList from '../pages/tenantadmin/departments/DepartmentList';
import DepartmentDetails from '../pages/tenantadmin/departments/DepartmentDetails';

import DepartmentBudgetList from '../pages/tenantadmin/planning/DepartmentBudgetList';
import DepartmentBudgetDetails from '../pages/tenantadmin/planning/DepartmentBudgetDetails';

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
                path="auditlogs"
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


        </Routes >
    );

};

export default TenantAdminRoutes;