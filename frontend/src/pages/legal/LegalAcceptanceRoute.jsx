import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import LegalAgreement from "./LegalAgreement";
import { getLegalStatus } from "../../services/legalService";
import { getUser } from "../../utils/auth";
import { getDashboardRoute } from "../../utils/roleRedirect";

const LegalAcceptanceRoute = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const user = getUser();

    const [policies, setPolicies] = useState(
        location.state?.policies || null
    );
    const [loading, setLoading] = useState(!location.state?.policies);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!user) {
            navigate("/login", { replace: true });
            return;
        }

        // Use the policy data passed from the login process.
        if (location.state?.policies) {
            setPolicies(location.state.policies);
            setLoading(false);
            return;
        }

        // Fallback when the user refreshes this route.
        const loadLegalStatus = async () => {
            try {
                const response = await getLegalStatus();

                if (!response?.success) {
                    throw new Error(
                        response?.message || "Unable to verify legal status."
                    );
                }

                if (!response.requires_action) {
                    navigate(getDashboardRoute(user.role), {
                        replace: true,
                    });
                    return;
                }

                setPolicies(response.policies || []);

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Unable to load legal documents."
                );
            } finally {
                setLoading(false);
            }
        };

        loadLegalStatus();
    }, [navigate, user?.id, user?.role, location.state]);

    const handleCompleted = async () => {
        navigate(getDashboardRoute(user.role), {
            replace: true,
        });
    };

    if (loading) {
        return (
            <div className="min-vh-100 d-flex justify-content-center align-items-center">
                <div className="spinner-border text-danger" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-vh-100 d-flex flex-column justify-content-center align-items-center p-4">
                <h5>Unable to Load Legal Documents</h5>
                <p className="text-muted">{error}</p>
                <button
                    className="btn btn-danger"
                    onClick={() => window.location.reload()}
                >
                    Retry
                </button>
            </div>
        );
    }

    if (!policies) return null;

    return (
        <LegalAgreement
            policies={policies}
            onCompleted={handleCompleted}
            user={user}
        />
    );
};

export default LegalAcceptanceRoute;