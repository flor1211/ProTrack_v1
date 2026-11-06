import { getLegalStatus } from "../services/legalService";
import { getDashboardRoute } from "./roleRedirect";
import { logout } from "./auth";

export const checkLegalBeforeRedirect = async (navigate, role) => {
    try {
        const response = await getLegalStatus();

        if (!response?.success) {
            throw new Error(
                response?.message || "Unable to verify legal acceptance."
            );
        }

        if (response.requires_action) {
            navigate("/legal/acceptance", {
                replace: true,
                state: {
                    policies: response.policies,
                },
            });

            return;
        }

        navigate(getDashboardRoute(role), { replace: true });

    } catch (error) {
        // Do not leave the user logged in if legal status cannot be verified.
        logout();

        throw new Error(
            error.response?.data?.message ||
            error.message ||
            "Unable to verify legal acceptance. Please try again."
        );
    }
};