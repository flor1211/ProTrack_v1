import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    Building2,
    Wallet,
    FileText,
    Users,
    Pencil,
    XCircle,
    ArrowLeft,
} from "lucide-react";

import TenantAdminLayout from "../../../layouts/TenantAdminLayout";

import EditDepartmentModal from "../../../components/tenantadmin/modals/EditDepartmentModal";
// import DeactivateDepartmentModal from "../../../components/tenantadmin/modals/DeactivateDepartmentModal";

import {
    getDepartmentDetails
} from "../../../services/planningService";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5c1018";
const INK = "#1a1a1a";
const MUTED = "#6b7280";
const BORDER = "#e8e6e1";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const statusStyles = {
    Active: { bg: "#dcf0e3", color: "#145c30" },
    Inactive: { bg: "#e5e7eb", color: "#374151" },
};

const styles = {
    page: {
        fontFamily,
    },

    /* ---------- Top bar ---------- */
    topBar: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "24px",
    },
    topLeft: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
    },
    backBtn: {
        width: "34px",
        height: "34px",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        flexShrink: 0,
    },
    pageTitle: {
        fontSize: "22px",
        fontWeight: 800,
        color: INK,
        margin: 0,
    },
    pageSubtitle: {
        fontSize: "14px",
        color: MUTED,
        margin: "6px 0 0",
    },
    topActions: {
        display: "flex",
        gap: "10px",
    },

    /* ---------- Buttons ---------- */
    actionBtn: {
        border: "none",
        borderRadius: "8px",
        backgroundColor: CRIMSON,
        padding: "8px 16px",
        fontSize: "13px",
        fontWeight: 600,
        color: "#ffffff",
        cursor: "pointer",
        fontFamily,
        whiteSpace: "nowrap",
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
    },
    outlineBtn: {
        border: `1px solid ${CRIMSON}`,
        borderRadius: "8px",
        backgroundColor: "#ffffff",
        padding: "8px 16px",
        fontSize: "13px",
        fontWeight: 600,
        color: CRIMSON,
        cursor: "pointer",
        fontFamily,
        whiteSpace: "nowrap",
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
    },

    /* ---------- KPI cards ---------- */
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "16px",
    },
    statCard: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "18px 20px",
    },
    statHeader: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        marginBottom: "14px",
    },
    statLabel: {
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: CRIMSON,
        margin: 0,
    },
    statValueRow: {
        display: "flex",
        alignItems: "baseline",
        gap: "8px",
        flexWrap: "wrap",
    },
    statValue: {
        fontSize: "22px",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.1,
        margin: 0,
    },
    statSubtext: {
        fontSize: "12.5px",
        color: MUTED,
        margin: "6px 0 0",
    },

    /* ---------- Panel ---------- */
    panel: {
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        boxShadow: "0 1px 3px rgba(17,17,17,0.04), 0 1px 2px rgba(17,17,17,0.03)",
    },
    panelHeader: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: `1px solid ${BORDER}`,
        padding: "16px 24px",
    },
    panelTitle: {
        fontSize: "16px",
        fontWeight: 700,
        color: CRIMSON,
        margin: 0,
    },
    panelBody: {
        padding: "24px",
    },

    /* ---------- Row layout for Info + Head panels ---------- */
    detailRow: {
        display: "grid",
        gridTemplateColumns: "7fr 3fr",
        gap: "16px",
        marginTop: "24px",
        alignItems: "start",
    },

    /* ---------- Info grid ---------- */
    infoGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(2, 1fr)",
        gap: "20px",
    },
    infoLabel: {
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: MUTED,
        margin: "0 0 6px",
        textTransform: "uppercase",
    },
    infoValueBold: {
        fontSize: "17px",
        fontWeight: 700,
        color: INK,
        margin: 0,
    },
    infoText: {
        fontSize: "14px",
        fontWeight: 400,
        color: "#374151",
        margin: 0,
        lineHeight: 1.5,
    },

    badge: {
        display: "inline-block",
        borderRadius: "10px",
        padding: "4px 12px",
        fontSize: "12px",
        fontWeight: 700,
        letterSpacing: "0.02em",
        whiteSpace: "nowrap",
    },
};

const StatusBadge = ({ status }) => {
    const s = statusStyles[status] || { bg: "#f0f0f0", color: MUTED };
    return (
        <span style={{ ...styles.badge, backgroundColor: s.bg, color: s.color }}>
            {status}
        </span>
    );
};

const DepartmentDetails = () => {

    const { id } = useParams();

    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);

    const [department, setDepartment] = useState(null);

    const [showEditModal, setShowEditModal] = useState(false);

    const [showDeactivateModal, setShowDeactivateModal] = useState(false);

    useEffect(() => {
        loadDepartment();
    }, []);

    const loadDepartment = async () => {

        try {
            const response = await getDepartmentDetails(id);
            setDepartment(response.data.data);

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }

    };

    if (loading) {

        return (

            <TenantAdminLayout>

                <div style={styles.page}>

                    <div style={styles.topBar}>
                        <div style={styles.topLeft}>
                            <button
                                type="button"
                                style={styles.backBtn}
                                onClick={() => navigate("/tenant/departments")}
                            >
                                <ArrowLeft size={16} color={CRIMSON} />
                            </button>
                            <div>
                                <h1 style={styles.pageTitle}>Department Details</h1>
                                <p style={styles.pageSubtitle}>Loading...</p>
                            </div>
                        </div>
                    </div>

                </div>

            </TenantAdminLayout>

        );

    }

    return (

        <TenantAdminLayout>

            <div style={styles.page}>

                {/* Top bar */}
                <div style={styles.topBar}>

                    <div style={styles.topLeft}>

                        <button
                            type="button"
                            style={styles.backBtn}
                            onClick={() => navigate("/tenant/departments")}
                            aria-label="Back to Departments"
                        >
                            <ArrowLeft size={16} color={CRIMSON} />
                        </button>

                        <div>
                            <h1 style={styles.pageTitle}>
                                {department.name}
                            </h1>
                            <p style={styles.pageSubtitle}>
                                Department Information
                            </p>
                        </div>

                    </div>

                    {department.is_active && (

                        <div style={styles.topActions}>

                            <button
                                style={styles.outlineBtn}
                                onClick={() => setShowEditModal(true)}
                            >
                                <Pencil size={13} />
                                Edit Department
                            </button>

                            <button
                                style={styles.actionBtn}
                                onClick={() => setShowDeactivateModal(true)}
                            >
                                <XCircle size={13} />
                                Deactivate Department
                            </button>

                        </div>

                    )}

                </div>

                {/* KPI cards */}
                <div style={styles.cardGrid}>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <Users size={16} color={CRIMSON} strokeWidth={2} />
                            <p style={styles.statLabel}>USERS</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                {department.total_users}
                            </p>
                        </div>
                        <p style={styles.statSubtext}>Assigned to department</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <Wallet size={16} color={CRIMSON} strokeWidth={2} />
                            <p style={styles.statLabel}>ALLOCATED BUDGET</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                ₱{Number(
                                    department.active_budget
                                ).toLocaleString()}
                            </p>
                        </div>
                        <p style={styles.statSubtext}>Current fiscal year</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <Wallet size={16} color={CRIMSON} strokeWidth={2} />
                            <p style={styles.statLabel}>REMAINING BUDGET</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                ₱{Number(
                                    department.remaining_budget
                                ).toLocaleString()}
                            </p>
                        </div>
                        <p style={styles.statSubtext}>Available to commit</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <FileText size={16} color={CRIMSON} strokeWidth={2} />
                            <p style={styles.statLabel}>PURCHASE REQUESTS</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                {department.total_purchase_requests}
                            </p>
                        </div>
                        <p style={styles.statSubtext}>Total submitted</p>
                    </div>

                </div>

                {/* Department Information + Department Head */}
                <div style={styles.detailRow}>

                    <div style={styles.panel}>

                        <div style={styles.panelHeader}>
                            <h2 style={styles.panelTitle}>Department Information</h2>
                        </div>

                        <div style={styles.panelBody}>

                            <div style={styles.infoGrid}>

                                <div>
                                    <p style={styles.infoLabel}>Department Name</p>
                                    <p style={styles.infoValue}>{department.name}</p>
                                </div>

                                <div>
                                    <p style={styles.infoLabel}>Department Code</p>
                                    <p style={styles.infoValue}>
                                        {department.code || "-"}
                                    </p>
                                </div>

                                <div>
                                    <p style={styles.infoLabel}>Status</p>
                                    <StatusBadge
                                        status={
                                            department.is_active
                                                ? "Active"
                                                : "Inactive"
                                        }
                                    />
                                </div>

                                <div style={{ gridColumn: "1 / -1" }}>
                                    <p style={styles.infoLabel}>Description</p>
                                    <p style={styles.infoText}>
                                        {
                                            department.description ||
                                            "No description provided."
                                        }
                                    </p>
                                </div>

                                <div>
                                    <p style={styles.infoLabel}>Created</p>
                                    <p style={styles.infoValue}>
                                        {
                                            new Date(
                                                department.created_at
                                            ).toLocaleDateString(
                                                "en-PH",
                                                {
                                                    year: "numeric",
                                                    month: "long",
                                                    day: "numeric"
                                                }
                                            )
                                        }
                                    </p>
                                </div>

                            </div>

                        </div>

                    </div>

                    <div style={styles.panel}>

                        <div style={styles.panelHeader}>
                            <h2 style={styles.panelTitle}>Department Head</h2>
                        </div>

                        <div style={styles.panelBody}>

                            {

                                department.department_head ?

                                    (
                                        <div>

                                            <div style={{ marginBottom: "16px" }}>
                                                <p style={styles.infoLabel}>Name</p>
                                                <p style={styles.infoValue}>
                                                    {department.department_head.name}
                                                </p>
                                            </div>

                                            <div>
                                                <p style={styles.infoLabel}>Email</p>
                                                <p style={styles.infoValue}>
                                                    {department.department_head.email}
                                                </p>
                                            </div>

                                        </div>
                                    )

                                    :

                                    (
                                        <p style={styles.infoText}>
                                            No Department Head assigned.
                                        </p>
                                    )

                            }

                        </div>

                    </div>

                </div>

                {/* Procurement Activity */}
                <div style={{ ...styles.panel, marginTop: "24px" }}>

                    <div style={styles.panelHeader}>
                        <h2 style={styles.panelTitle}>Procurement Activity</h2>
                    </div>

                    <div style={styles.panelBody}>

                        <div style={styles.infoGrid}>

                            <div>
                                <p style={styles.infoLabel}>PPMPs</p>
                                <p style={styles.infoValueBold}>
                                    {department.total_ppmps}
                                </p>
                            </div>

                            <div>
                                <p style={styles.infoLabel}>Purchase Requests</p>
                                <p style={styles.infoValueBold}>
                                    {department.total_purchase_requests}
                                </p>
                            </div>

                        </div>

                    </div>

                </div>

            </div>

            <EditDepartmentModal
                show={showEditModal}
                department={department}
                onClose={() =>
                    setShowEditModal(false)
                }
                onSuccess={() => {
                    setShowEditModal(false);
                    loadDepartment();
                }}
            />
            {/* 
            <DeactivateDepartmentModal

                show={showDeactivateModal}

                department={department}

                onClose={() =>
                    setShowDeactivateModal(false)
                }

                onSuccess={() => {

                    navigate(
                        "/tenant-admin/planning/departments"
                    );

                }}

            /> */}

        </TenantAdminLayout>

    );

};

export default DepartmentDetails;