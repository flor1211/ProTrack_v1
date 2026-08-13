import { Navigate } from 'react-router-dom';
import { Routes, Route } from 'react-router-dom';

import RoleGuard from '../components/auth/RoleGuard';

import Dashboard from '../pages/bac/Dashboard';
import BACReviewList from '../pages/bac/BACReviewList';
import BACReviewDetails from '../pages/bac/BACReviewDetails';
import ComplianceAssessment from '../pages/bac/ComplianceAssessment';

import EvaluationList from '../pages/bac/quotation-evaluation/EvaluationList';
import EvaluationDetails from '../pages/bac/quotation-evaluation/EvaluationDetails';

import AuditLogs from '../pages/audit/AuditLogsList';
import Notifications from '../pages/notification/Notifications';

const BACMemberRoutes = () => {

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
                        allowedRoles={["BAC_MEMBER"]}
                    >
                        <Dashboard />

                    </RoleGuard>
                }
            />

            <Route
                path="pr"
                element={
                    <RoleGuard
                        allowedRoles={["BAC_MEMBER"]}
                    >
                        <BACReviewList />

                    </RoleGuard>
                }
            />


            <Route
                path="pr/:id"
                element={
                    <RoleGuard
                        allowedRoles={["BAC_MEMBER"]}
                    >
                        <BACReviewDetails />

                    </RoleGuard>
                }
            />

            <Route
                path="pr/:id/compliance"
                element={
                    <RoleGuard
                        allowedRoles={["BAC_MEMBER"]}
                    >
                        <ComplianceAssessment />

                    </RoleGuard>
                }
            />

            <Route
                path="evaluation"
                element={
                    <RoleGuard
                        allowedRoles={["BAC_MEMBER"]}
                    >
                        <EvaluationList />

                    </RoleGuard>
                }
            />

            <Route
                path="evaluation/:id"
                element={
                    <RoleGuard
                        allowedRoles={["BAC_MEMBER"]}
                    >
                        <EvaluationDetails />

                    </RoleGuard>
                }
            />

            <Route
                path="logs"
                element={
                    <RoleGuard
                        allowedRoles={["BAC_MEMBER"]}
                    >
                        <AuditLogs />

                    </RoleGuard>
                }
            />

            <Route
                path="notifications"
                element={
                    <RoleGuard allowedRoles={["BAC_MEMBER"]}>
                        <Notifications />
                    </RoleGuard>
                }
            />

            {/* <Route
                path="rfq"
                element={
                    <RoleGuard
                        allowedRoles={["BAC_MEMBER"]}
                    >
                        <RFQList />

                    </RoleGuard>
                }
            />

            <Route
                path="rfq/:id"
                element={
                    <RoleGuard
                        allowedRoles={["BAC_MEMBER"]}
                    >
                        <RFQDetails />

                    </RoleGuard>
                }
            /> */}



        </Routes >
    );

};

export default BACMemberRoutes;

