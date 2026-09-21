import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const TenantContext = createContext();

export const TenantProvider = ({ children }) => {
    const [tenant, setTenant] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadTenantBranding = async () => {
            const hostname = window.location.hostname;

            let tenantSubdomain = null;

            // Local development
            // Example:
            // bsu-lipa.protrack.localhost
            if (hostname.endsWith(".protrack.localhost")) {
                tenantSubdomain = hostname.split(".")[0];
            }

            // Production
            // Example:
            // bsu-lipa.protrack.com
            else if (hostname.endsWith(".protrack.com")) {
                tenantSubdomain = hostname.split(".")[0];
            }

            // Platform domain
            // Example:
            // protrack.localhost
            if (!tenantSubdomain) {
                setTenant(null);
                setLoading(false);
                return;
            }

            try {
                const response = await api.get(
                    "/tenant/branding/public/",
                    {
                        headers: {
                            "X-Tenant": tenantSubdomain,
                        },
                    }
                );

                if (response.data?.success) {
                    const tenantData = response.data.data;
                    setTenant(tenantData);
                } else {
                    setTenant(null)
                }

            } catch (error) {
                console.error(
                    "Failed to load tenant branding:",
                    error
                );

                setTenant(null);
            } finally {
                setLoading(false);
            }
        };

        loadTenantBranding();
    }, []);

    useEffect(() => {
        if (!tenant) {

            document.documentElement.style.setProperty(
                "--tenant-primary",
                "#00008b"
            );

            document.documentElement.style.setProperty(
                "--tenant-secondary",
                "#9b9b9b"
            );

            return;
        }

        document.documentElement.style.setProperty(
            "--tenant-primary",
            tenant.primary_color || "#8B0000"
        );

        document.documentElement.style.setProperty(
            "--tenant-secondary",
            tenant.secondary_color || "#FFFFFF"
        );
    }, [tenant]);


    return (
        <TenantContext.Provider
            value={{
                tenant,
                loading,
            }}
        >
            {children}
        </TenantContext.Provider>
    );
};

export const useTenant = () => {
    const context = useContext(TenantContext);

    if (!context) {
        throw new Error(
            "useTenant must be used inside a TenantProvider"
        );
    }

    return context;
};