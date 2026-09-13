import { Navigate, Route, Routes } from "react-router-dom";

import RoleGuard from "../components/auth/RoleGuard";

import Dashboard from "../pages/procurement-head/Dashboard";

import FiscalYearList from "../pages/procurement-head/planning/FiscalYearList";
import FiscalYearDetails from "../pages/procurement-head/planning/FiscalYearDetails";

import DepartmentBudgetList from "../pages/procurement-head/planning/DepartmentBudgetList";
import DepartmentBudgetDetails from "../pages/procurement-head/planning/DepartmentBudgetDetails";

import PPMPManagementList from "../pages/procurement-head/planning/PPMPList";
import PPMPApprovalDetails from "../pages/procurement-head/planning/PPMPApprovalDetails";

import APPApprovalList from "../pages/procurement-head/planning/APPList";
import APPApprovalDetails from "../pages/procurement-head/planning/APPApprovalDetails";

import PRList from '../pages/procurement-head/procurement/PRList';
import PRApprove from "../pages/procurement-head/procurement/PRApprove";

import RFQList from "../pages/procurement-head/rfq/RFQList";
import CreateRFQ from "../pages/procurement-head/rfq/CreateRFQ";
import RFQDetails from "../pages/procurement-head/rfq/RFQDetails";

import AwardRecommendationList from "../pages/procurement-head/award/AwardRecommendationList";
import AwardRecommendationDetails from "../pages/procurement-head/award/AwardRecommendationDetails";

import AwardedRFQList from "../pages/procurement-head/awarded/AwardedRFQList";
import AwardedRFQDetails from "../pages/procurement-head/awarded/AwardedRFQDetails";

import PurchaseOrderList from "../pages/purchaseorders/PurchaseOrderList";
import PurchaseOrderDetails from "../pages/procurement-head/purchase-order/PurchaseOrderDetails";

// import DeliveryConfirmationList from "../pages/procurement-head/deliveries/DeliveryConfirmationList";
// import DeliveryConfirmationDetails from "../pages/procurement-head/deliveries/DeliveryConfirmationDetails.jsx";

import Suppliers from "../pages/procurement-head/supplier/Suppliers";
import SupplierDetails from "../pages/procurement-head/supplier/SupplierDetails";

import AuditLogs from "../pages/audit/AuditLogsList";
import Notifications from "../pages/notification/Notifications";

import MarketBasketAnalytics from "../pages/analytics/MarketBasketAnalytics";

import Profile from '../pages/procurement-head/Profile';

export default function ProcurementHead() {

    return (

        <Routes>

            <Route
                index
                element={<Navigate to="dashboard" replace />}
            />

            <Route
                path="dashboard"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <Dashboard />
                    </RoleGuard>
                }
            />

            <Route
                path="budgets"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <DepartmentBudgetList />
                    </RoleGuard>
                }
            />

            <Route
                path="budgets/:id"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <DepartmentBudgetDetails />
                    </RoleGuard>
                }
            />

            <Route
                path="fy"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <FiscalYearList />
                    </RoleGuard>
                }
            />

            <Route
                path="fy/:id"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <FiscalYearDetails />
                    </RoleGuard>
                }
            />

            <Route
                path="ppmps"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <PPMPManagementList />
                    </RoleGuard>
                }
            />

            <Route
                path="ppmps/:id"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <PPMPApprovalDetails />
                    </RoleGuard>
                }
            />


            <Route
                path="apps"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <APPApprovalList />
                    </RoleGuard>
                }
            />

            <Route
                path="apps/:id"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <APPApprovalDetails />
                    </RoleGuard>
                }
            />

            <Route
                path="pr"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <PRList />
                    </RoleGuard>
                }
            />

            <Route
                path="pr/:id"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <PRApprove />
                    </RoleGuard>
                }
            />

            <Route
                path="rfq"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <RFQList />
                    </RoleGuard>
                }
            />

            <Route
                path="rfq/create"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <CreateRFQ />
                    </RoleGuard>
                }
            />

            <Route
                path="rfq/:id"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <RFQDetails />
                    </RoleGuard>
                }
            />

            <Route
                path="recommendations"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <AwardRecommendationList />
                    </RoleGuard>
                }
            />

            <Route
                path="recommendations/:id"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <AwardRecommendationDetails />
                    </RoleGuard>
                }
            />

            <Route
                path="awarded"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <AwardedRFQList />
                    </RoleGuard>
                }
            />

            <Route
                path="awarded/:id"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <AwardedRFQDetails />
                    </RoleGuard>
                }
            />

            <Route
                path="po"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <PurchaseOrderList />
                    </RoleGuard>
                }
            />

            <Route
                path="po/:id"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <PurchaseOrderDetails />
                    </RoleGuard>
                }
            />

            {/* <Route
                path="delivery"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <DeliveryConfirmationList />
                    </RoleGuard>
                }
            />

            <Route
                path="delivery/:id"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <DeliveryConfirmationDetails />
                    </RoleGuard>
                }
            /> */}

            <Route
                path="suppliers"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <Suppliers />
                    </RoleGuard>
                }
            />

            <Route
                path="suppliers/:supplierId"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <SupplierDetails />
                    </RoleGuard>
                }
            />


            <Route
                path="logs"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <AuditLogs />
                    </RoleGuard>
                }
            />

            <Route
                path="notifications"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <Notifications />
                    </RoleGuard>
                }
            />

            <Route
                path="analytics"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <MarketBasketAnalytics />
                    </RoleGuard>
                }
            />


            <Route
                path="profile"
                element={
                    <RoleGuard allowedRoles={["PROCUREMENT_HEAD"]}>
                        <Profile />
                    </RoleGuard>
                }
            />

        </Routes>

    );

}