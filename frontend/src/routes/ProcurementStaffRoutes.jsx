import { Navigate, Route, Routes } from "react-router-dom";

import RoleGuard from "../components/auth/RoleGuard";

import Dashboard from "../pages/procurement-staff/Dashboard";

import PPMPManagementList from "../pages/procurement-staff/planning/PPMPList";
import PPMPDetails from "../pages/procurement-staff/planning/PPMPDetails";

import APPList from "../pages/procurement-staff/planning/APPList";
import APPDetails from "../pages/procurement-staff/planning/APPDetails";

import PRList from '../pages/procurement-staff/procurement/PRList';
import PRReview from "../pages/procurement-staff/procurement/PRReview";

import StaffRFQList from "../pages/procurement-staff/rfq/StaffRFQList";
import StaffRFQCreate from "../pages/procurement-staff/rfq/StaffRFQCreate";
import StaffRFQConsolidationCreate from "../pages/procurement-staff/rfq/StaffRFQConsolidationCreate";
import StaffRFQDetails from "../pages/procurement-staff/rfq/StaffRFQDetails";

import Suppliers from "../pages/procurement-staff/supplier/Suppliers";
import SupplierDetails from "../pages/procurement-staff/supplier/SupplierDetails";

import MarketBasketAnalytics from "../pages/analytics/MarketBasketAnalytics";

import AuditLogs from "../pages/audit/AuditLogsList";
import Notifications from "../pages/notification/Notifications";
import Profile from "../pages/procurement-staff/Profile";

export default function ProcurementStaff() {

    return (

        <Routes>

            <Route
                index
                element={<Navigate to="dashboard" replace />}
            />

            <Route
                path="dashboard"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_STAFF"]}>
                        <Dashboard />
                    </RoleGuard>
                }
            />

            <Route
                path="ppmps"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_STAFF"]}>
                        <PPMPManagementList />
                    </RoleGuard>
                }
            />

            <Route
                path="ppmps/:id"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_STAFF"]}>
                        <PPMPDetails />
                    </RoleGuard>
                }
            />

            <Route
                path="apps"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_STAFF"]}>
                        <APPList />
                    </RoleGuard>
                }
            />

            <Route
                path="apps/:id"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_STAFF"]}>
                        <APPDetails />
                    </RoleGuard>
                }
            />

            <Route
                path="pr"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_STAFF"]}>
                        <PRList />
                    </RoleGuard>
                }
            />


            <Route
                path="pr/:id"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_STAFF"]}>
                        <PRReview />
                    </RoleGuard>
                }
            />

            <Route
                path="rfq"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_STAFF"]}>
                        <StaffRFQList />
                    </RoleGuard>
                }
            />

            <Route
                path="rfq/consolidate"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_STAFF"]}>
                        <StaffRFQConsolidationCreate />
                    </RoleGuard>
                }
            />

            <Route
                path="rfq/create"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_STAFF"]}>
                        <StaffRFQCreate />
                    </RoleGuard>
                }
            />

            <Route
                path="rfq/create/:id"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_STAFF"]}>
                        <StaffRFQCreate />
                    </RoleGuard>
                }
            />

            <Route
                path="rfq/:id"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_STAFF"]}>
                        <StaffRFQDetails />
                    </RoleGuard>
                }
            />

            <Route
                path="suppliers"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_STAFF"]}>
                        <Suppliers />
                    </RoleGuard>
                }
            />

            <Route
                path="suppliers/:supplierId"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_STAFF"]}>
                        <SupplierDetails />
                    </RoleGuard>
                }
            />

            <Route
                path="analytics"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_STAFF"]}>
                        <MarketBasketAnalytics />
                    </RoleGuard>
                }
            />

            <Route
                path="notifications"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_STAFF"]}>
                        <Notifications />
                    </RoleGuard>
                }
            />

            <Route
                path="profile"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_STAFF"]}>
                        <Profile />
                    </RoleGuard>
                }
            />

            <Route
                path="logs"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_STAFF"]}>
                        <AuditLogs />
                    </RoleGuard>
                }
            />

        </Routes>

    );

}
