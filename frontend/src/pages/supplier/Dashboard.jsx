import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";
import {
    FileText,
    Clock,
    CheckCircle2,
    FolderOpen,
    CheckCircle,
    Bell,
    Info,
    ClipboardList,
    ArrowUpRight,
} from "lucide-react";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5c1018";
const INK = "#1a1a1a";
const MUTED = "#6b7280";
const BORDER = "#e8e6e1";
const SUBTLE_BG = "#ffffff";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const summaryCards = [
    {
        label: "OPEN RFQS",
        value: "12",
        icon: FileText,
        note: "+2 this week",
        noteColor: MUTED,
        noteIcon: true,
    },
    {
        label: "CLOSING SOON",
        value: "5",
        icon: Clock,
        note: "Action needed",
        noteColor: MUTED,
        noteIcon: false,
    },
    {
        label: "AWARDED RFQS",
        value: "8",
        icon: CheckCircle2,
        note: "This month",
        noteColor: MUTED,
        noteIcon: false,
    },
    {
        label: "CLOSED RFQS",
        value: "3",
        icon: FolderOpen,
        note: "No change",
        noteColor: MUTED,
        noteIcon: false,
    },
];

const recentRFQs = [
    {
        id: "RFQ-2023-0892",
        title: "Office Equipment Upgrade",
        category: "IT Hardware",
        closingDate: "Oct 12, 2023",
        status: "OPEN",
    },
    {
        id: "RFQ-2023-0914",
        title: "Fleet Maintenance Services",
        category: "Services",
        closingDate: "Oct 15, 2023",
        status: "CLOSING",
    },
    {
        id: "RFQ-2023-0788",
        title: "Raw Materials - Batch C",
        category: "Manufacturing",
        closingDate: "Oct 20, 2023",
        status: "OPEN",
    },
];

const recentQuotations = [
    {
        id: "QTN-10224",
        rfqRef: "RFQ-2023-0892",
        amount: "$12,450.00",
        status: "SUBMITTED",
    },
    {
        id: "QTN-10198",
        rfqRef: "RFQ-2023-0552",
        amount: "$4,820.00",
        status: "AWARDED",
    },
];

const recentActivity = [
    {
        icon: CheckCircle,
        title: "New RFQ Published",
        description:
            "Procurement Office published RFQ-2023-0945 for Supply of Stationery.",
        time: "2 HOURS AGO",
    },
    {
        icon: Bell,
        title: "RFQ Deadline Extended",
        description:
            "Deadline for RFQ-2023-0892 has been moved to Oct 25, 2023.",
        time: "5 HOURS AGO",
    },
    {
        icon: CheckCircle,
        title: "Quotation Awarded",
        description:
            "Your quotation QTN-10198 has been selected for award. Pending final PO.",
        time: "YESTERDAY",
    },
    {
        icon: Info,
        title: "Profile Verification",
        description:
            "Annual business permit verification successfully completed.",
        time: "OCT 08, 2023",
    },
];

const statusStyles = {
    OPEN: { bg: "#dcf0e3", color: "#145c30" },
    CLOSING: { bg: "#fef3cd", color: "#7a5c0a" },
    SUBMITTED: { bg: "#dbeafe", color: "#1d4ed8" },
    AWARDED: { bg: "#dcf0e3", color: "#145c30" },
};

const styles = {
    page: {
        fontFamily,
    },

    /* ---------- KPI cards ---------- */
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "16px",
        marginTop: "28px",
    },
    statCard: {
        borderRadius: "10px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
        padding: "18px 22px",
    },
    statCardHeader: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        marginBottom: "12px",
    },
    statCardLabel: {
        color: CRIMSON,
        fontWeight: 700,
        fontSize: "12px",
        letterSpacing: "0.4px",
        textTransform: "uppercase",
    },
    statCardBottom: {
        display: "flex",
        alignItems: "baseline",
        gap: "10px",
    },
    statValue: {
        fontSize: "28px",
        fontWeight: 700,
        color: INK,
        lineHeight: 1.1,
        margin: 0,
    },
    statNote: {
        display: "flex",
        alignItems: "center",
        gap: "2px",
        fontSize: "12px",
        fontWeight: 600,
    },

    /* ---------- Main grid ---------- */
    mainGrid: {
        display: "grid",
        gridTemplateColumns: "2fr 1fr",
        gap: "24px",
        marginTop: "24px",
        alignItems: "start",
    },
    leftCol: {
        display: "flex",
        flexDirection: "column",
        gap: "24px",
    },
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
    viewAllBtn: {
        fontSize: "13px",
        fontWeight: 700,
        color: CRIMSON,
        background: "none",
        border: "none",
        padding: 0,
        cursor: "pointer",
        fontFamily,
    },

    /* ---------- Tables ---------- */
    table: {
        width: "100%",
        borderCollapse: "collapse",
        textAlign: "left",
    },
    thRow: {
        backgroundColor: CRIMSON,
    },
    th: {
        padding: "12px 24px",
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: "#ffffff",
    },
    td: {
        padding: "16px 24px",
        borderBottom: "1px solid #f1efe9",
        color: "#374151",
        fontSize: "14px",
        verticalAlign: "top",
    },
    rfqId: {
        margin: 0,
        fontWeight: 700,
        color: INK,
        fontSize: "14px",
    },
    rfqTitle: {
        margin: "3px 0 0",
        fontSize: "13px",
        color: MUTED,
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

    /* ---------- Activity panel ---------- */
    activityPanel: {
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "24px",
        boxShadow: "0 1px 3px rgba(17,17,17,0.04), 0 1px 2px rgba(17,17,17,0.03)",
    },
    activityList: {
        listStyle: "none",
        margin: 0,
        padding: 0,
        display: "flex",
        flexDirection: "column",
        gap: "24px",
        position: "relative",
    },
    activityLine: {
        position: "absolute",
        left: "15px",
        top: "8px",
        bottom: "8px",
        width: "1px",
        backgroundColor: BORDER,
    },
    activityItem: {
        display: "flex",
        gap: "16px",
        position: "relative",
    },
    activityIconWrap: {
        width: "32px",
        height: "32px",
        borderRadius: "50%",
        backgroundColor: CRIMSON,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        position: "relative",
        zIndex: 1,
    },
    activityTitle: {
        margin: 0,
        fontWeight: 700,
        fontSize: "14px",
        color: INK,
    },
    activityDesc: {
        margin: "4px 0 0",
        fontSize: "13.5px",
        color: MUTED,
        lineHeight: 1.5,
    },
    activityTime: {
        margin: "6px 0 0",
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: CRIMSON,
    },
    auditBtn: {
        marginTop: "24px",
        width: "100%",
        boxSizing: "border-box",
        border: "none",
        borderRadius: "8px",
        backgroundColor: CRIMSON_DARK,
        padding: "11px 0",
        fontSize: "13.5px",
        fontWeight: 700,
        color: "#ffffff",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        fontFamily,
        boxShadow: "0 2px 6px rgba(122,22,32,0.2)",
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

const Dashboard = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem("access");
        const user = JSON.parse(localStorage.getItem("user") || "null");

        if (!token || !user) {
            navigate("/supplier/login");
        }
    }, [navigate]);

    return (
        <SupplierLayout>
            <div style={styles.page}>
                <PageHeader
                    title="Dashboard"
                    subtitle="Here's a summary of your active procurement activities for today."
                />

                {/* Summary cards */}
                <div style={styles.cardGrid}>
                    {summaryCards.map(({ label, value, icon: Icon, note, noteColor, noteIcon }) => (
                        <div key={label} style={styles.statCard}>
                            <div style={styles.statCardHeader}>
                                <Icon size={18} color={CRIMSON} strokeWidth={2} />
                                <span style={styles.statCardLabel}>{label}</span>
                            </div>
                            <div style={styles.statCardBottom}>
                                <p style={styles.statValue}>{value}</p>
                                <span style={{ ...styles.statNote, color: noteColor }}>
                                    {noteIcon && <ArrowUpRight size={13} color={noteColor} />}
                                    {note}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Main content: tables + activity */}
                <div style={styles.mainGrid}>
                    <div style={styles.leftCol}>
                        {/* Recent RFQs */}
                        <div style={styles.panel}>
                            <div style={styles.panelHeader}>
                                <h2 style={styles.panelTitle}>Recent RFQs</h2>
                                <button style={styles.viewAllBtn}>View All</button>
                            </div>
                            <div style={{ overflowX: "auto" }}>
                                <table style={styles.table}>
                                    <thead>
                                        <tr style={styles.thRow}>
                                            <th style={styles.th}>RFQ DETAILS</th>
                                            <th style={styles.th}>CATEGORY</th>
                                            <th style={styles.th}>CLOSING DATE</th>
                                            <th style={styles.th}>STATUS</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentRFQs.map((rfq) => (
                                            <tr key={rfq.id}>
                                                <td style={styles.td}>
                                                    <p style={styles.rfqId}>{rfq.id}</p>
                                                    <p style={styles.rfqTitle}>{rfq.title}</p>
                                                </td>
                                                <td style={styles.td}>{rfq.category}</td>
                                                <td style={styles.td}>{rfq.closingDate}</td>
                                                <td style={styles.td}>
                                                    <StatusBadge status={rfq.status} />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Recent Quotations */}
                        <div style={styles.panel}>
                            <div style={styles.panelHeader}>
                                <h2 style={styles.panelTitle}>Recent Quotations</h2>
                                <button style={styles.viewAllBtn}>View All</button>
                            </div>
                            <div style={{ overflowX: "auto" }}>
                                <table style={styles.table}>
                                    <thead>
                                        <tr style={styles.thRow}>
                                            <th style={styles.th}>QUOTATION ID</th>
                                            <th style={styles.th}>RFQ REFERENCE</th>
                                            <th style={styles.th}>AMOUNT</th>
                                            <th style={styles.th}>STATUS</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentQuotations.map((q) => (
                                            <tr key={q.id}>
                                                <td style={{ ...styles.td, fontWeight: 700, color: INK }}>
                                                    {q.id}
                                                </td>
                                                <td style={styles.td}>{q.rfqRef}</td>
                                                <td style={{ ...styles.td, fontWeight: 700, color: INK }}>
                                                    {q.amount}
                                                </td>
                                                <td style={styles.td}>
                                                    <StatusBadge status={q.status} />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div style={styles.activityPanel}>
                        <h2 style={{ ...styles.panelTitle, marginBottom: "20px" }}>
                            Recent Activity
                        </h2>
                        <ul style={styles.activityList}>
                            <div style={styles.activityLine} />
                            {recentActivity.map((item, idx) => {
                                const Icon = item.icon;
                                return (
                                    <li key={idx} style={styles.activityItem}>
                                        <div style={styles.activityIconWrap}>
                                            <Icon size={16} color="#ffffff" strokeWidth={2} />
                                        </div>
                                        <div>
                                            <p style={styles.activityTitle}>{item.title}</p>
                                            <p style={styles.activityDesc}>{item.description}</p>
                                            <p style={styles.activityTime}>{item.time}</p>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                        <button style={styles.auditBtn}>
                            <ClipboardList size={14} />
                            View Full Audit Log
                        </button>
                    </div>
                </div>
            </div>
        </SupplierLayout>
    );
};

export default Dashboard;