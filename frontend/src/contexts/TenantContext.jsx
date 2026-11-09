import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const TenantContext = createContext();

export const DEFAULT_PRIMARY_COLOR = "#8B0000";
const DEFAULT_SECONDARY_COLOR = "#FFFFFF";
const HEX_COLOR_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

const normalizeHexColor = (value, fallback) => {
    if (typeof value !== "string") return fallback;

    const color = value.trim();
    if (!HEX_COLOR_PATTERN.test(color)) return fallback;

    if (color.length === 4) {
        return `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`.toUpperCase();
    }

    return color.toUpperCase();
};

const getReadableForeground = (hexColor) => {
    const value = hexColor.slice(1);
    const channels = [0, 2, 4].map((index) => {
        const channel = parseInt(value.slice(index, index + 2), 16) / 255;
        return channel <= 0.04045
            ? channel / 12.92
            : ((channel + 0.055) / 1.055) ** 2.4;
    });
    const luminance = (0.2126 * channels[0]) + (0.7152 * channels[1]) + (0.0722 * channels[2]);
    const whiteContrast = 1.05 / (luminance + 0.05);
    const blackContrast = (luminance + 0.05) / 0.05;

    return blackContrast >= whiteContrast ? "#000000" : "#FFFFFF";
};

const normalizeTenantBranding = (branding) => {
    if (!branding) return null;

    const primaryColor = normalizeHexColor(
        branding.primary_color,
        DEFAULT_PRIMARY_COLOR
    );

    return {
        ...branding,
        primary_color: primaryColor,
        secondary_color: normalizeHexColor(
            branding.secondary_color,
            DEFAULT_SECONDARY_COLOR
        ),
    };
};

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
            else if (hostname.endsWith(".pro-track.tech")) {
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
                    const tenantData = normalizeTenantBranding(response.data.data);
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

    const updateTenantBranding = (branding) => {
        setTenant((currentTenant) => normalizeTenantBranding({
            ...currentTenant,
            ...branding,
        }));
    };

    useEffect(() => {
        const normalizedTenant = normalizeTenantBranding(tenant);
        const primaryColor = normalizedTenant?.primary_color || DEFAULT_PRIMARY_COLOR;
        const secondaryColor = normalizedTenant?.secondary_color || DEFAULT_SECONDARY_COLOR;
        const root = document.documentElement;

        root.style.setProperty("--tenant-primary", primaryColor);
        root.style.setProperty("--tenant-secondary", secondaryColor);
        root.style.setProperty(
            "--brand-primary-foreground",
            getReadableForeground(primaryColor)
        );
    }, [tenant]);


    return (
        <TenantContext.Provider
            value={{
                tenant,
                loading,
                updateTenantBranding,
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
