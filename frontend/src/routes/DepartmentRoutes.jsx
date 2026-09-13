import { Navigate } from 'react-router-dom';
import { Routes, Route } from 'react-router-dom';

import RoleGuard from '../components/auth/RoleGuard';

import Dashboard from '../pages/department/Dashboard';
import PPMPList from '../pages/department/planning/PPMPList';
import PPMPDetails from '../pages/department/planning/PPMPDetails';

import PurchaseRequestList from '../pages/department/procurement/PurchaseRequestList';
import CreatePurchaseRequest from '../pages/department/procurement/CreatePurchaseRequest';
import PurchaseRequestDetails from '../pages/department/procurement/PurchaseRequestDetails';

import DeliveryConfirmationList from '../pages/department/deliveries/DeliveryConfirmationList';
import DeliveryConfirmationDetails from '../pages/department/deliveries/DeliveryConfirmationDetails';

import AuditLogs from '../pages/audit/AuditLogsList';
import Notifications from '../pages/notification/Notifications';

import Profile from '../pages/department/Profile';

const DepartmentRoutes = () => {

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
                        allowedRoles={["DEPARTMENT_HEAD"]}
                    >
                        <Dashboard />

                    </RoleGuard>
                }
            />

            <Route
                path="ppmps"
                element={
                    <RoleGuard
                        allowedRoles={["DEPARTMENT_HEAD"]}
                    >
                        <PPMPList />

                    </RoleGuard>
                }
            />

            <Route
                path="ppmps/:id"
                element={
                    <RoleGuard
                        allowedRoles={["DEPARTMENT_HEAD"]}
                    >
                        <PPMPDetails />

                    </RoleGuard>
                }
            />

            <Route
                path="pr"
                element={
                    <RoleGuard
                        allowedRoles={["DEPARTMENT_HEAD"]}
                    >
                        <PurchaseRequestList />

                    </RoleGuard>
                }
            />


            <Route
                path="pr/create"
                element={
                    <RoleGuard
                        allowedRoles={["DEPARTMENT_HEAD"]}
                    >
                        <CreatePurchaseRequest />

                    </RoleGuard>
                }
            />

            <Route
                path="pr/:id"
                element={
                    <RoleGuard
                        allowedRoles={["DEPARTMENT_HEAD"]}
                    >
                        <PurchaseRequestDetails />

                    </RoleGuard>
                }
            />

            <Route
                path="deliveries"
                element={
                    <RoleGuard
                        allowedRoles={["DEPARTMENT_HEAD"]}
                    >
                        <DeliveryConfirmationList />

                    </RoleGuard>
                }
            />

            <Route
                path="deliveries/:id"
                element={
                    <RoleGuard
                        allowedRoles={["DEPARTMENT_HEAD"]}
                    >
                        <DeliveryConfirmationDetails />

                    </RoleGuard>
                }
            />

            <Route
                path="logs"
                element={
                    <RoleGuard
                        allowedRoles={["DEPARTMENT_HEAD"]}
                    >
                        <AuditLogs />

                    </RoleGuard>
                }
            />

            <Route
                path="notifications"
                element={
                    <RoleGuard allowedRoles={["DEPARTMENT_HEAD"]}>
                        <Notifications />
                    </RoleGuard>
                }
            />

            <Route
                path="profile"
                element={
                    <RoleGuard allowedRoles={["DEPARTMENT_HEAD"]}>
                        <Profile />
                    </RoleGuard>
                }
            />


        </Routes >
    );

};

export default DepartmentRoutes;

