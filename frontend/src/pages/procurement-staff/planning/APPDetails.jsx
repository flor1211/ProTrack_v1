import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementStaffLayout from "../../../layouts/ProcurementStaffLayout";
import PageHeader from "../../../components/procurement/ProcurementPageHeader";

import AttachPPMPModal from "../../../components/procurement/modals/AttachPPMPModal";

import {
    getAPPDetails,
    submitAPP,
} from "../../../services/planningService";

/* ---------- Design tokens ---------- */
const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

/* ---------- Status color logic ---------- */
/* Yellow = draft/pending/under review, Green = positive outcome, Red = negative outcome */
const YELLOW = { bg: "#FFF3CD", color: "#8A6D00" };
const GREEN = { bg: "#E6F4EA", color: "#1E7E34" };
const RED = { bg: "#FBE7E7", color: "#8B0000" };

const getStatusStyle = (status) => {
    switch (status) {
        case "APPROVED":
            return GREEN;
        case "REJECTED":
            return RED;
        case "DRAFT":
        case "SUBMITTED":
        case "UNDER_REVIEW":
            return YELLOW;
        default:
            return YELLOW;
    }
};

const styles = {
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(2, 1fr)",
        gap: "16px",
        marginTop: "8px",
        marginBottom: "16px",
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
        fontSize: "12px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: CRIMSON,
        margin: 0,
        fontFamily,
    },
    statValueRow: {
        display: "flex",
        alignItems: "baseline",
        gap: "8px",
    },
    statValue: {
        fontSize: "24px",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.1,
        margin: 0,
        fontFamily,
    },
    statSubtext: {
        display: "flex",
        alignItems: "center",
        gap: "4px",
        fontSize: "12.5px",
        color: MUTED,
        margin: "4px 0 0",
        fontFamily,
    },
};

const IconList = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M14 3v5h5" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M9 13h6M9 17h6" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
);

const IconPeso = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M9 8h4.5a2.5 2.5 0 0 1 0 5H9m0 0V7m0 4v6m-1.5-8H14M7.5 12H14" stroke="#8B0000" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
);

const IconLink = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M9 15l6-6" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M11 7l1-1a3.5 3.5 0 015 5l-1 1M13 17l-1 1a3.5 3.5 0 01-5-5l1-1" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconSend = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M22 2L11 13" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M22 2l-7 20-4-9-9-4 20-7z" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const APPDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [app, setApp] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [showAttachModal, setShowAttachModal] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        loadAPP();
    }, [id]);

    const loadAPP = async () => {
        try {
            setLoading(true);

            const response = await getAPPDetails(id);

            setApp(response.data.data);
        } catch (error) {
            console.error(error);
            alert("Unable to load APP details.");
            navigate("/staff/apps");
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
        }).format(Number(amount || 0));
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const getStatusBadge = (status) => {
        const style = getStatusStyle(status);

        return (
            <span
                className="badge rounded-pill px-3 py-2"
                style={{
                    backgroundColor: style.bg,
                    color: style.color,
                    fontWeight: 600,
                    fontSize: "0.75rem",
                }}
            >
                {status}
            </span>
        );
    };

    const handleSubmitAPP = async () => {
        if (!window.confirm("Submit this Annual Procurement Plan?")) return;

        try {
            setSubmitting(true);

            await submitAPP(id);

            alert("APP submitted successfully.");

            navigate("/staff/apps");
        } catch (error) {
            console.error(error);

            alert(error.response?.data?.message || "Unable to submit APP.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <ProcurementStaffLayout>
                <div className="text-center py-5">
                    <div className="spinner-border" style={{ color: "#8B0000" }} />
                </div>
            </ProcurementStaffLayout>
        );
    }

    if (!app) {
        return (
            <ProcurementStaffLayout>
                <div className="alert alert-danger">APP not found.</div>
            </ProcurementStaffLayout>
        );
    }

    const ppmps = app.ppmps || [];
    const pageCount = Math.max(1, Math.ceil(ppmps.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visiblePPMPs = ppmps.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <ProcurementStaffLayout>
            <div className="d-flex align-items-center gap-3 mb-4">
                <button
                    type="button"
                    onClick={() => navigate("/staff/apps")}
                    style={{
                        background: "none",
                        border: "1px solid #D1D5DB",
                        borderRadius: 6,
                        width: 34,
                        height: 34,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        flexShrink: 0,
                    }}
                >
                    <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M8 2L2 8L8 14" stroke="#8B0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>
                <div>
                    <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                        APP Details
                    </h4>
                    <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                        Fiscal Year {app.fiscal_year}
                    </p>
                </div>
            </div>

            {/* KPIs */}
            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconList />
                        <p style={styles.statLabel}>ATTACHED PPMPS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{app.total_ppmps}</p>
                    </div>
                    <p style={styles.statSubtext}>Department plans included</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconPeso />
                        <p style={styles.statLabel}>TOTAL BUDGET</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{formatCurrency(app.total_budget)}</p>
                    </div>
                    <p style={styles.statSubtext}>Combined requested amount</p>
                </div>

            </div>

            {/* APP Information (60%) + Actions (40%) */}
            <div className="row mb-4 g-3" style={{ fontFamily }}>
                <div className="col-12 col-lg-7">
                    <div className="border rounded h-100">
                        <div
                            className="d-flex align-items-center gap-2 px-3 py-3"
                            style={{
                                backgroundColor: "#ffffff",
                                color: "#8B0000",
                                borderRadius: "0.375rem 0.375rem 0 0",
                                borderBottom: "1px solid #eee",
                            }}
                        >
                            <span className="fw-bold">APP Information</span>
                        </div>

                        <div className="p-4">
                            <div className="row">
                                <div className="col-md-6 mb-4">
                                    <div
                                        className="text-uppercase small fw-bold mb-1"
                                        style={{ letterSpacing: "0.5px", color: MUTED }}
                                    >
                                        Fiscal Year
                                    </div>
                                    <div className="fw-bold" style={{ color: "#000000" }}>FY {app.fiscal_year}</div>
                                </div>

                                <div className="col-md-6 mb-4">
                                    <div
                                        className="text-uppercase small fw-bold mb-1"
                                        style={{ letterSpacing: "0.5px", color: MUTED }}
                                    >
                                        Status
                                    </div>
                                    <div>{getStatusBadge(app.status)}</div>
                                </div>

                                <div className="col-md-6 mb-4">
                                    <div
                                        className="text-uppercase small fw-bold mb-1"
                                        style={{ letterSpacing: "0.5px", color: MUTED }}
                                    >
                                        Generated By
                                    </div>
                                    <div className="fw-bold" style={{ color: "#000000" }}>{app.generated_by_name}</div>
                                </div>

                                <div className="col-md-6 mb-4">
                                    <div
                                        className="text-uppercase small fw-bold mb-1"
                                        style={{ letterSpacing: "0.5px", color: MUTED }}
                                    >
                                        Created Date
                                    </div>
                                    <div className="fw-bold" style={{ color: "#000000" }}>{formatDate(app.created_at)}</div>
                                </div>

                                <div className="col-md-6 mb-4">
                                    <div
                                        className="text-uppercase small fw-bold mb-1"
                                        style={{ letterSpacing: "0.5px", color: MUTED }}
                                    >
                                        Approved By
                                    </div>
                                    <div className="fw-bold" style={{ color: "#000000" }}>{app.approved_by_name || "-"}</div>
                                </div>

                                <div className="col-md-6 mb-4">
                                    <div
                                        className="text-uppercase small fw-bold mb-1"
                                        style={{ letterSpacing: "0.5px", color: MUTED }}
                                    >
                                        Approved Date
                                    </div>
                                    <div className="fw-bold" style={{ color: "#000000" }}>{formatDate(app.approved_at)}</div>
                                </div>

                                <div className="col-md-6">
                                    <div
                                        className="text-uppercase small fw-bold mb-1"
                                        style={{ letterSpacing: "0.5px", color: MUTED }}
                                    >
                                        Total Budget
                                    </div>
                                    <div className="fw-bold" style={{ fontSize: "1.1rem", color: INK }}>
                                        {formatCurrency(app.total_budget)}
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <div
                                        className="text-uppercase small fw-bold mb-1"
                                        style={{ letterSpacing: "0.5px", color: MUTED }}
                                    >
                                        Attached PPMPs
                                    </div>
                                    <div className="fw-bold" style={{ fontSize: "1.1rem", color: INK }}>
                                        {app.total_ppmps}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Actions panel */}
                <div className="col-12 col-lg-5">
                    <div className="border rounded h-100">
                        <div
                            className="d-flex align-items-center gap-2 px-3 py-3"
                            style={{
                                backgroundColor: "#ffffff",
                                color: "#8B0000",
                                borderRadius: "0.375rem 0.375rem 0 0",
                                borderBottom: "1px solid #eee",
                            }}
                        >
                            <span className="fw-bold">Actions</span>
                        </div>

                        <div className="p-4">
                            <p className="text-muted" style={{ fontSize: "0.9rem" }}>
                                Attach all approved PPMPs to this Annual Procurement Plan before submitting it to the Procurement Head.
                            </p>

                            {app.status === "DRAFT" ? (
                                <div className="d-flex flex-column gap-2">
                                    <button
                                        className="btn"
                                        onClick={() => setShowAttachModal(true)}
                                        style={{
                                            border: `1px solid ${CRIMSON}`,
                                            color: CRIMSON,
                                            backgroundColor: "#fff",
                                            fontWeight: 600,
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "8px",
                                            justifyContent: "center",
                                        }}
                                    >
                                        <IconLink />
                                        Attach Approved PPMPs
                                    </button>

                                    <button
                                        className="btn"
                                        disabled={submitting || app.total_ppmps === 0}
                                        onClick={handleSubmitAPP}
                                        style={{
                                            backgroundColor: CRIMSON,
                                            color: "#fff",
                                            fontWeight: 600,
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "8px",
                                            justifyContent: "center",
                                        }}
                                    >
                                        {submitting ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm" role="status" />
                                                Submitting...
                                            </>
                                        ) : (
                                            <>
                                                <IconSend />
                                                Submit APP
                                            </>
                                        )}
                                    </button>
                                </div>
                            ) : (
                                <div
                                    className="rounded p-3"
                                    style={{ backgroundColor: "#F7F7F5", color: MUTED, fontSize: "0.85rem" }}
                                >
                                    No further action needed — this APP is {app.status.toLowerCase()}.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Attached PPMPs */}
            <div className="border rounded mb-4" style={{ fontFamily }}>
                <div
                    className="d-flex align-items-center justify-content-between px-3 py-3"
                    style={{
                        backgroundColor: "#ffffff",
                        color: "#8B0000",
                        borderRadius: "0.375rem 0.375rem 0 0",
                        borderBottom: "1px solid #eee",
                    }}
                >
                    <span className="fw-bold">Attached PPMPs</span>

                    <div className="d-flex align-items-center gap-2">
                        <span
                            className="badge rounded-pill px-3 py-2"
                            style={{ backgroundColor: "#FBE7E7", color: "#8B0000", fontWeight: 600, fontSize: "0.75rem" }}
                        >
                            {ppmps.length} PPMP(s)
                        </span>

                        {app.status === "DRAFT" && (
                            <button
                                className="btn btn-sm"
                                onClick={() => setShowAttachModal(true)}
                                style={{
                                    border: `1px solid ${CRIMSON}`,
                                    color: CRIMSON,
                                    backgroundColor: "#fff",
                                    fontWeight: 600,
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "6px",
                                }}
                            >
                                <IconLink />
                                Attach
                            </button>
                        )}
                    </div>
                </div>

                <div className="table-responsive">
                    {ppmps.length === 0 ? (
                        <div className="text-center py-4 text-muted">
                            No PPMPs attached.
                        </div>
                    ) : (
                        <table className="table align-middle mb-0">
                            <thead>
                                <tr style={{ backgroundColor: "#8B0000" }}>
                                    <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }}>
                                        Department
                                    </th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>
                                        Total Budget
                                    </th>
                                    <th className="text-uppercase small fw-semibold py-3 text-center text-white" style={{ backgroundColor: "#8B0000" }}>
                                        Status
                                    </th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>
                                        Approved By
                                    </th>
                                    <th className="text-uppercase small fw-semibold py-3 pe-3 text-white" style={{ backgroundColor: "#8B0000" }}>
                                        Approved At
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {visiblePPMPs.map((ppmp) => (
                                    <tr key={ppmp.id}>
                                        <td className="ps-3 fw-bold">{ppmp.department}</td>
                                        <td>{formatCurrency(ppmp.total_budget)}</td>
                                        <td className="text-center">
                                            <span
                                                className="badge rounded-pill px-3 py-2"
                                                style={{
                                                    backgroundColor: "#E6F4EA",
                                                    color: "#1E7E34",
                                                    fontWeight: 600,
                                                    fontSize: "0.75rem",
                                                }}
                                            >
                                                {ppmp.status}
                                            </span>
                                        </td>
                                        <td>{ppmp.approved_by_name || "-"}</td>
                                        <td className="pe-3">{formatDate(ppmp.approved_at)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {ppmps.length > 0 && (
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <span className="small text-muted" style={{ fontFamily }}>
                        Showing {(safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, ppmps.length)} of {ppmps.length} PPMPs
                    </span>
                    <nav>
                        <ul className="pagination pagination-sm mb-0">
                            <li className={`page-item ${safePage === 1 ? "disabled" : ""}`}>
                                <button className="page-link" onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}>
                                    ‹
                                </button>
                            </li>
                            {Array.from({ length: pageCount }, (_, index) => (
                                <li className={`page-item ${safePage === index + 1 ? "active" : ""}`} key={index + 1}>
                                    <button
                                        className="page-link"
                                        style={safePage === index + 1 ? { backgroundColor: "#8B0000", borderColor: "#8B0000" } : {}}
                                        onClick={() => setCurrentPage(index + 1)}
                                    >
                                        {index + 1}
                                    </button>
                                </li>
                            ))}
                            <li className={`page-item ${safePage === pageCount ? "disabled" : ""}`}>
                                <button className="page-link" onClick={() => setCurrentPage((prev) => Math.min(prev + 1, pageCount))}>
                                    ›
                                </button>
                            </li>
                        </ul>
                    </nav>
                </div>
            )}

            <AttachPPMPModal
                show={showAttachModal}
                onHide={() => setShowAttachModal(false)}
                appId={id}
                onSuccess={() => {
                    setShowAttachModal(false);
                    loadAPP();
                }}
            />
        </ProcurementStaffLayout>
    );
};

export default APPDetails;