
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
