import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import PageHeader from '../../../components/procurement/ProcurementPageHeader';

import RejectAPPModal from "../../../components/procurement/modals/RejectAPPModal";

import {
    getAPPDetails,
    approveAPP,
} from "../../../services/planningService";

/* ---------- Design tokens ---------- */
const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack — matches Bootstrap's default so table, inputs,
   selects, and buttons all render the SAME typeface as PPMPManagementList. */
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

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

const statusStyles = {
    DRAFT: { bg: "#EAEAEA", color: "#555555" },
    SUBMITTED: { bg: "#FFF3CD", color: "#8A6D00" },
    APPROVED: { bg: "#E6F4EA", color: "#1E7E34" },
    REJECTED: { bg: "#FBE7E7", color: "#8B0000" },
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

const IconCheck = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5 12.5l4.5 4.5L19 7" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const APPApprovalDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [app, setApp] = useState(null);
    const [loading, setLoading] = useState(true);
    const [approving, setApproving] = useState(false);

    const [showRejectModal, setShowRejectModal] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        fetchAPP();
    }, [id]);

    const fetchAPP = async () => {
        try {
            setLoading(true);

            const response = await getAPPDetails(id);

            setApp(response.data.data);
        } catch (error) {
            console.error("Failed to load APP.", error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to approve this APP?"
        );

        if (!confirmed) return;

        try {
            setApproving(true);

            await approveAPP(id);

            alert("APP approved successfully.");

            navigate("/head/apps");
        } catch (error) {
            console.error(error);
            alert("Unable to approve APP.");
        } finally {
            setApproving(false);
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
            hour: "numeric",
            minute: "2-digit",
        });
    };

    const getStatusBadge = (status) => {
        const style = statusStyles[status] || statusStyles.DRAFT;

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
                {status?.charAt(0) + status?.slice(1).toLowerCase()}
            </span>
        );
    };

    if (loading) {
        return (
            <ProcurementHeadLayout>
                <div className="text-center py-5">
                    <div className="spinner-border" style={{ color: "#8B0000" }} />
                </div>
            </ProcurementHeadLayout>
        );
    }

    if (!app) {
        return (
            <ProcurementHeadLayout>
                <div className="alert alert-danger">
                    APP not found.
                </div>
            </ProcurementHeadLayout>
        );
    }

    const timelineEvents =
        app.status === "REJECTED"
            ? [
                  {
                      label: "Created",
                      name: app.generated_by_name,
                      date: app.created_at,
                      done: Boolean(app.created_at),
                  },
                  {
                      label: "Submitted",
                      name: app.generated_by_name,
                      date: app.submitted_at,
                      done: Boolean(app.submitted_at),
                  },
                  {
                      label: "Rejected",
                      name: app.rejected_by_name || "-",
                      date: app.rejected_at,
                      done: Boolean(app.rejected_at),
                  },
              ]
            : [
                  {
                      label: "Created",
                      name: app.generated_by_name,
                      date: app.created_at,
                      done: Boolean(app.created_at),
                  },
                  {
                      label: "Submitted",
                      name: app.generated_by_name,
                      date: app.submitted_at,
                      done: Boolean(app.submitted_at),
                  },
                  {
                      label: "Approved",
                      name: app.approved_by_name || "-",
                      date: app.approved_at,
                      done: Boolean(app.approved_at),
                  },
              ];

    const ppmps = app.ppmps || [];
    const pageCount = Math.max(1, Math.ceil(ppmps.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visiblePPMPs = ppmps.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <ProcurementHeadLayout>
            <div className="d-flex align-items-center gap-3 mb-4">
                <button
                    type="button"
                    onClick={() => navigate("/head/apps")}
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
                        APP Approval Details
                    </h4>
                    <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                        Review the submitted Annual Procurement Plan.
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

            {/* APP Information (60%) + Activity Timeline (40%) */}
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
                                    <div className="fw-bold" style={{ color: "#000000" }}>{app.fiscal_year}</div>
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
                                        Submitted At
                                    </div>
                                    <div className="fw-bold" style={{ color: "#000000" }}>{formatDate(app.submitted_at)}</div>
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
                                        Total PPMPs
                                    </div>
                                    <div className="fw-bold" style={{ fontSize: "1.1rem", color: INK }}>
                                        {app.total_ppmps}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Activity Timeline */}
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
                            <span className="fw-bold">Activity Timeline</span>
                        </div>

                        <div className="p-4">
                            {timelineEvents.map((event, index) => {
                                const isLast = index === timelineEvents.length - 1;

                                return (
                                    <div className="d-flex" key={event.label}>
                                        <div
                                            className="d-flex flex-column align-items-center"
                                            style={{ width: 28, flexShrink: 0 }}
                                        >
                                            <div
                                                className="d-flex align-items-center justify-content-center"
                                                style={{
                                                    width: 22,
                                                    height: 22,
                                                    borderRadius: "50%",
                                                    backgroundColor: event.done ? "#8B0000" : "#fff",
                                                    border: event.done ? "none" : "2px solid #D9D9D9",
                                                    flexShrink: 0,
                                                }}
                                            >
                                                {event.done && <IconCheck />}
                                            </div>
                                            {!isLast && (
                                                <div
                                                    style={{
                                                        width: 2,
                                                        flexGrow: 1,
                                                        minHeight: 36,
                                                        backgroundColor: event.done ? "#8B0000" : "#E5E5E5",
                                                    }}
                                                ></div>
                                            )}
                                        </div>

                                        <div
                                            className={isLast ? "pb-0" : "pb-3"}
                                            style={{ flexGrow: 1, paddingLeft: "0.85rem" }}
                                        >
                                            <div
                                                className="fw-bold"
                                                style={{
                                                    fontSize: "0.9rem",
                                                    color: event.done ? "#8B0000" : "#9CA3AF",
                                                }}
                                            >
                                                {event.label}
                                            </div>
                                            <div
                                                className="small"
                                                style={{ color: event.done ? "#1F2329" : "#B0B5BB" }}
                                            >
                                                {event.name}
                                            </div>
                                            <div
                                                className="small"
                                                style={{ color: event.done ? "#8A8A8A" : "#C6C9CD" }}
                                            >
                                                {formatDate(event.date)}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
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
                    <span
                        className="badge rounded-pill px-3 py-2"
                        style={{ backgroundColor: "#FBE7E7", color: "#8B0000", fontWeight: 600, fontSize: "0.75rem" }}
                    >
                        {ppmps.length} PPMP(s)
                    </span>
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
                                        <td>{ppmp.approved_by_name}</td>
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

            {/* Action Buttons */}
            {app.status === "SUBMITTED" && (
                <div className="d-flex justify-content-end gap-2" style={{ fontFamily }}>
                    <button
                        type="button"
                        className="btn btn-outline-secondary px-4"
                        onClick={() => setShowRejectModal(true)}
                    >
                        Reject APP
                    </button>

                    <button
                        type="button"
                        className="btn px-4"
                        style={{ backgroundColor: "#8B0000", color: "#fff" }}
                        onClick={handleApprove}
                        disabled={approving}
                    >
                        {approving ? (
                            <>
                                <span
                                    className="spinner-border spinner-border-sm me-2"
                                    role="status"
                                />
                                Approving...
                            </>
                        ) : (
                            "Approve APP"
                        )}
                    </button>
                </div>
            )}

            <RejectAPPModal
                show={showRejectModal}
                handleClose={() => setShowRejectModal(false)}
                appId={app.id}
                onSuccess={() => {
                    setShowRejectModal(false);
                    navigate("/head/apps");
                }}
            />
        </ProcurementHeadLayout>
    );
};

export default APPApprovalDetails;