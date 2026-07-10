

import TenantAdminLayout from "../../layouts/TenantAdminLayout";
import PageHeader from "../../components/tenantadmin/TenantAdminPageHeader";
import {
    Users,
    Building2,
    UserX,
    ClipboardCheck,
    ArrowUpRight,
    UserPlus,
    Wallet,
    FileText,
    Palette,
} from "lucide-react";

const maroon = "#7A1620";
const borderColor = "#E8E1DF";
const textMuted = "#8A8482";
const textDark = "#2A2523";

const statCards = [
    {
        label: "Total Users",
        value: "47",
        icon: <Users size={18} color={maroon} />,
        note: "+3 this month",
        noteColor: "#1E8E5A",
        noteIcon: <ArrowUpRight size={13} color="#1E8E5A" />,
    },
    {
        label: "Active Departments",
        value: "8",
        icon: <Building2 size={18} color={maroon} />,
        note: "No change",
        noteColor: textMuted,
        noteIcon: null,
    },
    {
        label: "Deactivated Accounts",
        value: "2",
        icon: <UserX size={18} color={maroon} />,
        note: "Pending review",
        noteColor: textMuted,
        noteIcon: null,
    },
    {
        label: "Audit Events Today",
        value: "1,284",
        icon: <ClipboardCheck size={18} color={maroon} />,
        note: "System healthy",
        noteColor: textMuted,
        noteIcon: null,
    },
];

const activityDays = [
    { day: "Mon", value: 40 },
    { day: "Tue", value: 65 },
    { day: "Wed", value: 50 },
    { day: "Thu", value: 80 },
    { day: "Fri", value: 95 },
    { day: "Sat", value: 30 },
    { day: "Sun", value: 20 },
];

const usersByRole = [
    { label: "Procurement Staff", pct: 22 },
    { label: "Department Users", pct: 70 },
    { label: "Supplier Accounts", pct: 18 },
    { label: "Deactivated", pct: 5 },
];

const recentActivity = [
    {
        icon: <UserPlus size={16} color="#fff" />,
        title: "Created user account",
        text: (
            <>
                <strong>J. Dela Cruz</strong> — Department User (CICS)
            </>
        ),
        time: "Today 9:14 AM",
    },
    {
        icon: <Wallet size={16} color="#fff" />,
        title: "Updated budget allocation",
        text: (
            <>
                <strong>COE</strong> — ₱380,000 → ₱420,000
            </>
        ),
        time: "Today 8:50 AM",
    },
    {
        icon: <UserX size={16} color="#fff" />,
        title: "Deactivated account",
        text: (
            <>
                <strong>P. Ramos</strong> (resigned — Procurement Staff)
            </>
        ),
        time: "Yesterday 4:22 PM",
    },
    {
        icon: <FileText size={16} color="#fff" />,
        title: "Added document type",
        text: (
            <>
                <strong>Omnibus Sworn Statement</strong> (optional)
            </>
        ),
        time: "May 7, 2025",
    },
    {
        icon: <Palette size={16} color="#fff" />,
        title: "Updated institution branding",
        text: <>Logo and primary color changed</>,
        time: "May 6, 2025",
    },
];

const departmentBudgets = [
    { dept: "CICS", budget: "₱500,000", utilization: 68, status: "Active" },
    { dept: "COE", budget: "₱420,000", utilization: 55, status: "Active" },
    { dept: "CBA", budget: "₱210,000", utilization: 40, status: "Active" },
    { dept: "CAHS", budget: "₱175,000", utilization: 32, status: "Active" },
];

const cardStyle = {
    background: "#fff",
    border: `1px solid ${borderColor}`,
    borderRadius: 10,
    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
};

const sectionTitleStyle = {
    fontWeight: 700,
    margin: 0,
    color: maroon,
    fontSize: 16,
};

const StatusBadge = ({ label }) => {
    const styles = {
        Active: { bg: "#E7F6EE", color: "#1E8E5A" },
        Pending: { bg: "#FCF3D8", color: "#C08A1E" },
    };
    const s = styles[label] || styles.Active;
    return (
        <span
            style={{
                background: s.bg,
                color: s.color,
                fontSize: 12,
                fontWeight: 700,
                padding: "4px 12px",
                borderRadius: 20,
            }}
        >
            {label.toUpperCase()}
        </span>
    );
};

const ProgressBar = ({ pct, color }) => (
    <div
        style={{
            background: "#EFEAE8",
            borderRadius: 6,
            height: 6,
            width: "100%",
            overflow: "hidden",
        }}
    >
        <div
            style={{
                width: `${pct}%`,
                background: color,
                height: "100%",
                borderRadius: 6,
            }}
        />
    </div>
);

const Dashboard = () => {
    const maxActivity = Math.max(...activityDays.map((d) => d.value));

    return (
        <TenantAdminLayout>
            <PageHeader
                title="Dashboard"
                subtitle="Here's a summary of system activity for today."
            />

            {/* Stat Cards */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: 16,
                    marginBottom: 20,
                }}
            >
                {statCards.map((card) => (
                    <div key={card.label} style={{ ...cardStyle, padding: "18px 22px" }}>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                marginBottom: 12,
                            }}
                        >
                            {card.icon}
                            <small
                                style={{
                                    color: maroon,
                                    fontWeight: 700,
                                    fontSize: 12,
                                    letterSpacing: 0.4,
                                    textTransform: "uppercase",
                                }}
                            >
                                {card.label}
                            </small>
                        </div>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "baseline",
                                gap: 10,
                            }}
                        >
                            <span style={{ fontSize: 28, fontWeight: 700, color: textDark }}>
                                {card.value}
                            </span>
                            <span
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 2,
                                    fontSize: 12,
                                    fontWeight: 600,
                                    color: card.noteColor,
                                }}
                            >
                                {card.noteIcon}
                                {card.note}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Main Layout */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "1.3fr 1fr",
                    gap: 16,
                }}
            >
                {/* Left column */}
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    {/* User Activity Chart */}
                    <div style={{ ...cardStyle, padding: 24 }}>
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "flex-start",
                                marginBottom: 24,
                            }}
                        >
                            <div>
                                <h6 style={sectionTitleStyle}>User Activity — Last 7 Days</h6>
                                <small style={{ color: textMuted }}>
                                    Logins and account changes per day
                                </small>
                            </div>
                            <span
                                style={{
                                    border: `1px solid ${maroon}`,
                                    color: maroon,
                                    fontSize: 12,
                                    fontWeight: 600,
                                    padding: "4px 12px",
                                    borderRadius: 20,
                                }}
                            >
                                ● Live
                            </span>
                        </div>

                        <div style={{ width: "100%", display: "flex", justifyContent: "center", padding: "8px 0 6px" }}>
                            {(() => {
                                const graphHeight = 220;
                                const margin = { top: 16, right: 20, bottom: 28, left: 44 };
                                const width = 640;
                                const height = graphHeight;
                                const innerWidth = width - margin.left - margin.right;
                                const innerHeight = height - margin.top - margin.bottom;
                                const n = activityDays.length;
                                const barWidth = innerWidth / n * 0.56;
                                const ticks = 4;
                                const tickValues = Array.from({ length: ticks + 1 }, (_, i) =>
                                    Math.round((maxActivity * i) / ticks)
                                );

                                return (
                                    <svg
                                        viewBox={`0 0 ${width} ${height + margin.top + margin.bottom}`}
                                        width="100%"
                                        height={height + margin.top + margin.bottom}
                                        preserveAspectRatio="xMidYMid meet"
                                    >
                                        <g transform={`translate(${margin.left}, ${margin.top})`}>
                                            {tickValues.map((tv, i) => {
                                                const y = innerHeight - (tv / maxActivity) * innerHeight;
                                                return (
                                                    <g key={i}>
                                                        <line
                                                            x1={0}
                                                            x2={innerWidth}
                                                            y1={y}
                                                            y2={y}
                                                            stroke="#EFEAE8"
                                                            strokeWidth={1}
                                                        />
                                                        <text
                                                            x={-10}
                                                            y={y + 4}
                                                            fontSize={11}
                                                            fill="#5A5250"
                                                            textAnchor="end"
                                                        >
                                                            {tv}
                                                        </text>
                                                    </g>
                                                );
                                            })}

                                            {activityDays.map((d, i) => {
                                                const x = i * (innerWidth / n) + (innerWidth / n - barWidth) / 2;
                                                const h = (d.value / maxActivity) * innerHeight;
                                                const y = innerHeight - h;
                                                return (
                                                    <g key={d.day}>
                                                        <rect
                                                            x={x}
                                                            y={y}
                                                            width={barWidth}
                                                            height={h}
                                                            rx={4}
                                                            fill={maroon}
                                                        />
                                                        <text
                                                            x={x + barWidth / 2}
                                                            y={innerHeight + 18}
                                                            fontSize={12}
                                                            fill={textMuted}
                                                            textAnchor="middle"
                                                        >
                                                            {d.day}
                                                        </text>
                                                    </g>
                                                );
                                            })}

                                            <line
                                                x1={0}
                                                x2={innerWidth}
                                                y1={innerHeight}
                                                y2={innerHeight}
                                                stroke="#E8E1DF"
                                                strokeWidth={1}
                                            />
                                        </g>
                                    </svg>
                                );
                            })()}
                        </div>
                    </div>

                    {/* Department Budget Overview */}
                    <div style={{ ...cardStyle, padding: 0, overflow: "hidden" }}>
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                padding: "20px 24px 16px",
                            }}
                        >
                            <h6 style={sectionTitleStyle}>Department Budget Overview</h6>
                            <a
                                href="#"
                                style={{
                                    color: maroon,
                                    fontWeight: 600,
                                    fontSize: 13,
                                    textDecoration: "none",
                                }}
                            >
                                View All
                            </a>
                        </div>

                        <table style={{ width: "100%", borderCollapse: "collapse" }}>
                            <thead>
                                <tr style={{ background: maroon }}>
                                    <th style={thStyle}>Department</th>
                                    <th style={thStyle}>Budget</th>
                                    <th style={thStyle}>Utilization</th>
                                    <th style={thStyle}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {departmentBudgets.map((row, i) => (
                                    <tr
                                        key={row.dept}
                                        style={{
                                            borderBottom:
                                                i !== departmentBudgets.length - 1
                                                    ? `1px solid ${borderColor}`
                                                    : "none",
                                        }}
                                    >
                                        <td style={tdStyle}>
                                            <strong>{row.dept}</strong>
                                        </td>
                                        <td style={tdStyle}>{row.budget}</td>
                                        <td style={{ ...tdStyle, width: 140 }}>
                                            <ProgressBar pct={row.utilization} color="#C08A1E" />
                                        </td>
                                        <td style={tdStyle}>
                                            <StatusBadge label={row.status} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right column */}
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    {/* Users by Role */}
                    <div style={{ ...cardStyle, padding: 24 }}>
                        <h6 style={{ ...sectionTitleStyle, marginBottom: 20 }}>
                            Users by Role
                        </h6>
                        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                            {usersByRole.map((role) => (
                                <div key={role.label}>
                                    <div
                                        style={{
                                            fontSize: 13,
                                            color: textDark,
                                            marginBottom: 6,
                                        }}
                                    >
                                        {role.label}
                                    </div>
                                    <ProgressBar pct={role.pct} color={maroon} />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Recent Admin Activity */}
                    <div style={{ ...cardStyle, padding: 24 }}>
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginBottom: 18,
                            }}
                        >
                            <h6 style={sectionTitleStyle}>Recent Admin Activity</h6>
                            <a
                                href="#"
                                style={{
                                    color: maroon,
                                    fontWeight: 600,
                                    fontSize: 13,
                                    textDecoration: "none",
                                }}
                            >
                                View All
                            </a>
                        </div>

                        <div>
                            {recentActivity.map((item, i) => (
                                <div
                                    key={i}
                                    style={{
                                        display: "flex",
                                        gap: 14,
                                        padding: "14px 0",
                                        borderBottom:
                                            i !== recentActivity.length - 1
                                                ? `1px solid ${borderColor}`
                                                : "none",
                                    }}
                                >
                                    <div
                                        style={{
                                            width: 34,
                                            height: 34,
                                            borderRadius: "50%",
                                            background: maroon,
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            flexShrink: 0,
                                        }}
                                    >
                                        {item.icon}
                                    </div>
                                    <div>
                                        <div
                                            style={{
                                                fontSize: 14,
                                                fontWeight: 700,
                                                color: textDark,
                                            }}
                                        >
                                            <strong>{item.title}</strong>
                                        </div>
                                        <div style={{ fontSize: 13.5, color: "#5A5250" }}>
                                            {item.text}
                                        </div>
                                        <small style={{ color: textMuted }}>{item.time}</small>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </TenantAdminLayout>
    );
};

const thStyle = {
    color: "#fff",
    fontSize: 12,
    fontWeight: 600,
    textAlign: "left",
    padding: "10px 24px",
    textTransform: "uppercase",
};

const tdStyle = {
    padding: "12px 24px",
    fontSize: 13.5,
    color: textDark,

};


export default Dashboard;