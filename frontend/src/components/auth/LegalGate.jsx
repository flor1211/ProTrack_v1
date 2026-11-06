mport { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import LegalAgreement from "../../pages/legal/LegalAcceptanceRoute";
import { getLegalStatus } from "../../services/legalService";
import { logout } from "../../utils/auth";

const isPublicAuthRoute = (pathname) => {
    return /\/(login|forgot-password|reset-password|password-reset-success|activate)(\/|$)/i.test(
        pathname
    );
};

const getStoredUser = () => {
    try {
        const storedUser = localStorage.getItem("user");
        return storedUser ? JSON.parse(storedUser) : null;
    } catch {
        return null;
    }
};

const LegalGate = ({ children }) => {
    const location = useLocation();

    const accessToken = localStorage.getItem("access");
    const user = getStoredUser();

    const userKey = user
        ? `${user.id || user.username}:${user.tenant_id || "global"}:${user.role}:${accessToken?.slice(-12)}`
        : null;

    const isAuthPage = isPublicAuthRoute(location.pathname);

    // Let RoleGuard handle accounts visiting the wrong portal.
    const roleMatchesPortal = location.pathname.startsWith("/supplier")
        ? user?.role === "SUPPLIER"
        : location.pathname.startsWith("/super")
            ? user?.role === "SUPER_ADMIN"
            : !["SUPPLIER", "SUPER_ADMIN"].includes(user?.role);

    const shouldCheckLegal =
        Boolean(accessToken && user) &&
        !isAuthPage &&
        roleMatchesPortal;

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        if (!shouldCheckLegal) {
            setLoading(false);
            setError("");
            return;
        }

        let cancelled = false;

        const checkLegalStatus = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getLegalStatus();

                if (!data?.success) {
                    throw new Error(
                        data?.message || "Unable to verify legal status."
                    );
                }

                if (!cancelled) {
                    setResult({
                        userKey,
                        data
                    });
                }

            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        err.message ||
                        "Unable to verify legal status."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        checkLegalStatus();

        return () => {
            cancelled = true;
        };

    }, [
        shouldCheckLegal,
        location.pathname,
        userKey,
        retryCount
    ]);

    const currentData =
        result?.userKey === userKey
            ? result.data
            : null;

    const refreshStatus = async () => {
        const data = await getLegalStatus();

        if (!data?.success) {
            throw new Error(
                data?.message || "Unable to refresh legal status."
            );
        }

        setResult({
            userKey,
            data
        });

        setError("");
    };

    const handleLogout = () => {
        logout();

        const loginPath =
            user?.role === "SUPPLIER"
                ? "/supplier/login"
                : user?.role === "SUPER_ADMIN"
                    ? "/super/login"
                    : "/login";

        window.location.assign(loginPath);
    };

    if (!shouldCheckLegal) {
        return children;
    }

    if (error) {
        return (
            <div className="min-vh-100 d-flex justify-content-center align-items-center bg-light p-3">
                <div
                    className="card border-0 shadow-sm p-4 text-center"
                    style={{ maxWidth: "420px", width: "100%" }}
                >
                    <h5 className="fw-bold">
                        Unable to Verify Legal Status
                    </h5>

                    <p className="text-muted small">
                        ProTrack could not verify your required legal
                        acknowledgements. Your access remains paused.
                    </p>

                    <div className="d-flex justify-content-center gap-2">
                        <button
                            className="btn btn-outline-secondary"
                            onClick={handleLogout}
                        >
                            Log Out
                        </button>

                        <button
                            className="btn text-white"
                            style={{ background: "#8B0000" }}
                            onClick={() => setRetryCount((count) => count + 1)}
                        >
                            Retry
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!currentData) {
        return (
            <div className="min-vh-100 d-flex flex-column justify-content-center align-items-center bg-light">
                <div
                    className="spinner-border"
                    style={{ color: "#8B0000" }}
                    role="status"
                />

                <p className="text-muted mt-3">
                    {loading
                        ? "Checking your legal acknowledgements..."
                        : "Preparing ProTrack..."}
                </p>
            </div>
        );
    }

    if (currentData.requires_action) {
        return (
            <LegalAgreement
                policies={currentData.policies || []}
                onCompleted={refreshStatus}
                user={user}
            />
        );
    }

    return children;
};

export default LegalGate;
