import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "react-bootstrap-icons";

import SuperAdminLayout from "../../../layouts/SuperAdminLayout";
import {
    getTenant,
    getTenantLogoPreview,
} from "../../../services/superadminService";

const TenantDetails = () => {

    const { tenantId } = useParams();
    const navigate = useNavigate();

    const [tenant, setTenant] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [privateLogoUrl, setPrivateLogoUrl] = useState(null);
    const [logoPreviewLoading, setLogoPreviewLoading] = useState(false);
    const [logoPreviewError, setLogoPreviewError] = useState(false);


    useEffect(() => {
        fetchTenant();
    }, [tenantId]);

    useEffect(() => {
        let active = true;
        let objectUrl = null;
        const logoUrl = tenant?.logo_url;

        setPrivateLogoUrl(null);
        setLogoPreviewError(false);

        if (!logoUrl || /^https?:\/\//i.test(logoUrl)) {
            setLogoPreviewLoading(false);
            return undefined;
        }

        let isPrivatePreviewRoute = false;
        try {
            const logoPath = new URL(logoUrl, window.location.origin).pathname;
            const expectedPath = `/api/superadmin/tenants/${tenant?.id}/logo/preview/`;
            isPrivatePreviewRoute = logoPath.replace(/\/$/, "") === expectedPath.replace(/\/$/, "");
        } catch {
            isPrivatePreviewRoute = false;
        }

        if (!isPrivatePreviewRoute || !tenant?.id) {
            setLogoPreviewLoading(false);
            setLogoPreviewError(true);
            return undefined;
        }

        setLogoPreviewLoading(true);
        getTenantLogoPreview(tenant.id)
            .then((blob) => {
                if (!active) return;
                if (!(blob instanceof Blob) || blob.size === 0 || !blob.type.startsWith("image/")) {
                    throw new Error("Logo preview is unavailable.");
                }
                objectUrl = URL.createObjectURL(blob);
                setPrivateLogoUrl(objectUrl);
            })
            .catch((previewError) => {
                if (!active) return;
                console.warn("Unable to load tenant logo preview:", previewError);
                setLogoPreviewError(true);
            })
            .finally(() => {
                if (active) setLogoPreviewLoading(false);
            });

        return () => {
            active = false;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [tenant?.id, tenant?.logo_url]);


    const fetchTenant = async () => {

        try {

            setLoading(true);
            setError("");

            const response = await getTenant(tenantId);

            if (!response?.success) {
                throw new Error(
                    response?.message ||
                    "Failed to load tenant."
                );
            }

            setTenant(response.data);

        } catch (err) {

            console.error(
                "Failed to load tenant:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Failed to load tenant."
            );

        } finally {

            setLoading(false);

        }

    };


    if (loading) {

        return (
            <SuperAdminLayout>
                <div style={styles.center}>
                    Loading tenant...
                </div>
            </SuperAdminLayout>
        );

    }


    if (error) {

        return (
            <SuperAdminLayout>

                <div style={styles.error}>
                    {error}
                </div>

            </SuperAdminLayout>
        );

    }


    if (!tenant) {
        return null;
    }

    const isLegacyLogoUrl = /^https?:\/\//i.test(tenant.logo_url || "");
    const displayedLogoUrl = isLegacyLogoUrl
        ? tenant.logo_url
        : privateLogoUrl;


    return (

        <SuperAdminLayout>

            <div style={styles.page}>

                {/* Back */}

                <button
                    style={styles.backButton}
                    onClick={() =>
                        navigate(
                            "/super/tenants"
                        )
                    }
                >

                    <ArrowLeft size={14} />

                    Back to Tenants

                </button>


                {/* Header */}

                <div style={styles.header}>

                    <div>

                        <div style={styles.title}>
                            {tenant.organization_name}
                        </div>

                        <div style={styles.subdomain}>
                            {tenant.subdomain}
                        </div>

                    </div>


                    <span
                        style={{
                            ...styles.status,
                            color: tenant.is_active
                                ? "#10B981"
                                : "#8892B8",
                            background:
                                tenant.is_active
                                    ? "rgba(16,185,129,.1)"
                                    : "#1C2035",
                        }}
                    >

                        {tenant.is_active
                            ? "Active"
                            : "Inactive"}

                    </span>

                </div>

                {/* Tenant Information + Branding */}

                <div style={styles.topGrid}>

                    {/* Branding */}

                    <div style={styles.card}>

                        <div style={styles.cardTitle}>
                            Branding
                        </div>

                        <div style={styles.brandingContent}>

                            {/* Logo */}

                            <div
                                style={{
                                    ...styles.logoPreview,
                                    background:
                                        tenant.logo_url
                                            ? "#FFFFFF"
                                            : tenant.primary_color ||
                                            "#6366F1",
                                }}
                            >
                                {displayedLogoUrl && !logoPreviewError ? (
                                    <img
                                        src={displayedLogoUrl}
                                        alt={`${tenant.organization_name} logo`}
                                        style={styles.logoImage}
                                        onError={() => setLogoPreviewError(true)}
                                    />
                                ) : logoPreviewLoading ? (
                                    <span style={styles.logoPlaceholder}>…</span>
                                ) : (
                                    <span style={styles.logoPlaceholder}>
                                        ?
                                    </span>
                                )}
                            </div>


                            {/* Colors */}

                            <div style={styles.colors}>

                                <div style={styles.colorItem}>

                                    <span
                                        style={{
                                            ...styles.colorSwatch,
                                            background:
                                                tenant.primary_color ||
                                                "#6366F1",
                                        }}
                                    />

                                    <div>
                                        <div style={styles.colorLabel}>
                                            Primary
                                        </div>

                                        <div style={styles.colorValue}>
                                            {tenant.primary_color ||
                                                "#6366F1"}
                                        </div>
                                    </div>

                                </div>


                                <div style={styles.colorItem}>

                                    <span
                                        style={{
                                            ...styles.colorSwatch,
                                            background:
                                                tenant.secondary_color ||
                                                "#FFFFFF",
                                        }}
                                    />

                                    <div>
                                        <div style={styles.colorLabel}>
                                            Secondary
                                        </div>

                                        <div style={styles.colorValue}>
                                            {tenant.secondary_color ||
                                                "#FFFFFF"}
                                        </div>
                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>


                    {/* Tenant Information */}

                    <div style={styles.card}>

                        <div style={styles.cardTitle}>
                            Tenant Information
                        </div>

                        <div style={styles.grid}>

                            <Info
                                label="Organization"
                                value={
                                    tenant.organization_name
                                }
                            />

                            <Info
                                label="Subdomain"
                                value={
                                    tenant.subdomain
                                }
                            />

                            <Info
                                label="Users"
                                value={
                                    tenant.user_count ?? 0
                                }
                            />

                            <Info
                                label="Registered"
                                value={
                                    formatDate(
                                        tenant.created_at
                                    )
                                }
                            />

                        </div>

                    </div>

                </div>


                {/* Tenant Administrator */}

                <div style={styles.card}>

                    <div style={styles.cardTitle}>
                        Tenant Administrator
                    </div>

                    {tenant.admin ? (

                        <div style={styles.admin}>

                            <div style={styles.avatar}>
                                {tenant.admin.first_name
                                    ?.charAt(0)
                                    ?.toUpperCase()}
                            </div>

                            <div>

                                <div style={styles.adminName}>
                                    {tenant.admin.first_name}{" "}
                                    {tenant.admin.last_name}
                                </div>

                                <div style={styles.adminEmail}>
                                    {tenant.admin.email}
                                </div>

                                <div style={styles.adminUsername}>
                                    @{tenant.admin.username}
                                </div>

                            </div>

                        </div>

                    ) : (

                        <div style={styles.noAdmin}>
                            No administrator assigned.
                        </div>

                    )}

                </div>


            </div>

        </SuperAdminLayout>

    );

};


const Info = ({
    label,
    value,
}) => (

    <div>

        <div style={styles.label}>
            {label}
        </div>

        <div style={styles.value}>
            {value || "—"}
        </div>

    </div>

);


const formatDate = (date) => {

    if (!date) {
        return "—";
    }

    return new Date(date).toLocaleDateString(
        "en-US",
        {
            month: "short",
            day: "numeric",
            year: "numeric",
        }
    );

};


const styles = {

    page: {
        width: "100%",
        color: "#1F2937",
        fontFamily: "'Outfit', sans-serif",
    },

    center: {
        color: "#6B7280",
        fontSize: "14px",
        padding: "40px",
        textAlign: "center",
    },

    error: {
        background: "#FEF2F2",
        border: "1px solid #FECACA",
        color: "#DC2626",
        padding: "12px",
        borderRadius: "6px",
        fontSize: "14px",
    },

    backButton: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        background: "transparent",
        border: "none",
        color: "#6B7280",
        fontSize: "14px",
        cursor: "pointer",
        padding: "0",
        marginBottom: "18px",
    },

    header: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "18px",
    },

    title: {
        fontSize: "20px",
        fontWeight: 800,
        color: "#111827",
    },

    subdomain: {
        marginTop: "4px",
        color: "#6B7280",
        fontSize: "14px",
        fontFamily: "'JetBrains Mono', monospace",
    },

    status: {
        padding: "5px 10px",
        borderRadius: "20px",
        fontSize: "11px",
        fontWeight: 700,
    },

    card: {
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "10px",
        padding: "18px",
        marginBottom: "14px",
        boxShadow: "0 1px 2px rgba(0, 0, 0, 0.03)",
    },

    cardTitle: {
        fontSize: "14px",
        fontWeight: 700,
        marginBottom: "18px",
        color: "#111827",
    },

    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(2, 1fr)",
        gap: "20px",
    },

    label: {
        fontSize: "11px",
        textTransform: "uppercase",
        letterSpacing: ".07em",
        color: "#9CA3AF",
        marginBottom: "5px",
        fontWeight: 700,
    },

    value: {
        fontSize: "14px",
        color: "#374151",
    },

    admin: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
    },

    avatar: {
        width: "42px",
        height: "42px",
        borderRadius: "50%",
        background: "#EEF2FF",
        color: "#6366F1",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "15px",
        fontWeight: 800,
    },

    adminName: {
        fontSize: "14px",
        fontWeight: 700,
        color: "#111827",
    },

    adminEmail: {
        fontSize: "11px",
        color: "#6B7280",
        marginTop: "3px",
    },

    adminUsername: {
        fontSize: "11px",
        color: "#9CA3AF",
        marginTop: "2px",
        fontFamily: "'JetBrains Mono', monospace",
    },

    noAdmin: {
        color: "#9CA3AF",
        fontSize: "13px",
    },

    branding: {
        display: "flex",
        alignItems: "flex-start",
        gap: "40px",
    },

    logoSection: {
        minWidth: "120px",
    },

    logoPreview: {
        width: "72px",
        height: "72px",
        borderRadius: "10px",
        border: "1px solid #E5E7EB",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        marginTop: "8px",
    },

    logoImage: {
        width: "100%",
        height: "100%",
        objectFit: "contain",
    },

    logoPlaceholder: {
        color: "#FFFFFF",
        fontSize: "24px",
        fontWeight: 800,
    },

    colorSection: {
        display: "flex",
        flexDirection: "column",
        gap: "18px",
    },

    colorValue: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        fontSize: "13px",
        color: "#374151",
    },

    colorSwatch: {
        width: "24px",
        height: "24px",
        borderRadius: "6px",
        border: "1px solid #D1D5DB",
        display: "inline-block",
    },

    topGrid: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "14px",
        marginBottom: "14px",
    },

    brandingContent: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "20px",
    },

    logoPreview: {
        width: "82px",
        height: "82px",
        borderRadius: "12px",
        border: "1px solid #E5E7EB",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
    },

    logoImage: {
        width: "100%",
        height: "100%",
        objectFit: "contain",
    },

    logoPlaceholder: {
        color: "#FFFFFF",
        fontSize: "26px",
        fontWeight: 800,
    },

    colors: {
        display: "flex",
        justifyContent: "center",
        gap: "28px",
        width: "100%",
    },

    colorItem: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
    },

    colorSwatch: {
        width: "26px",
        height: "26px",
        borderRadius: "7px",
        border: "1px solid #D1D5DB",
        flexShrink: 0,
    },

    colorLabel: {
        fontSize: "10px",
        color: "#9CA3AF",
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: ".05em",
    },

    colorValue: {
        fontSize: "12px",
        color: "#374151",
        fontFamily: "'JetBrains Mono', monospace",
        marginTop: "2px",
    },

};


export default TenantDetails;
