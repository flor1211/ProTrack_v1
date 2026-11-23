
import { useMemo, useState } from "react";
import TenantAdminLayout from "../../layouts/TenantAdminLayout";
import PageHeader from "../../components/tenantadmin/TenantAdminPageHeader";
import AuditLogsModal from "../../components/tenantadmin/AuditLogsModal";
import { Search, FileSpreadsheet, FileText, ChevronRight } from "lucide-react";

const CRIMSON = "#7a1620";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";

const AUDIT_EVENTS = [
    {
        id: 1,
        time: "09:14:22",
        day: "Today",
        date: "2025-05-09",
        user: "F. Rosales",
        userFull: "Florencio Jr. Rosales (System Admin)",
        action: "create",
        module: "User",
        record: "user:0091",
        ip: "192.168.1.4",
        description: "Created new user account",
        before: null,
        after: {
            id: "user:0091",
            first_name: "Juan",
            last_name: "Dela Cruz",
            email: "jdelacruz@batstate-u.edu.ph",
            role: "department_user",
            department: "CICS",
            status: true,
            created_at: "2025-05-09T09:14:22+08:00",
        },
    },
    {
        id: 2,
        time: "08:50:11",
        day: "Today",
        date: "2025-05-09",
        user: "F. Rosales",
        userFull: "Florencio Jr. Rosales (System Admin)",
        action: "update",
        module: "Department",
        record: "dept:COE",
        ip: "192.168.1.4",
        description: "Updated department information",
        before: { name: "College of Engineering", head: "Dr. Santos" },
        after: { name: "College of Engineering", head: "Dr. Reyes" },
    },
    {
        id: 3,
        time: "08:42:05",
        day: "Today",
        date: "2025-05-09",
        user: "R. Palas",
        userFull: "Ryan Paul Palas (Dept User)",
        action: "login",
        module: "Auth",
        record: "session",
        ip: "192.168.1.7",
        description: "User logged in",
        before: null,
        after: { email: "rppalas@batstate-u.edu.ph", device: "Chrome / Windows" },
    },
    {
        id: 4,
        time: "17:03:40",
        day: "Yesterday",
        date: "2025-05-08",
        user: "F. Rosales",
        userFull: "Florencio Jr. Rosales (System Admin)",
        action: "deactivate",
        module: "User",
        record: "user:0042",
        ip: "192.168.1.4",
        description: "Deactivated user account",
        before: { status: true },
        after: { status: false },
    },
    {
        id: 5,
        time: "14:22:10",
        day: "May 7",
        date: "2025-05-07",
        user: "F. Rosales",
        userFull: "Florencio Jr. Rosales (System Admin)",
        action: "create",
        module: "Settings",
        record: "doctype:007",
        ip: "192.168.1.4",
        description: "Created new document type",
        before: null,
        after: { id: "doctype:007", name: "Memo", fields: 6 },
    },
    {
        id: 6,
        time: "11:05:52",
        day: "May 6",
        date: "2025-05-06",
        user: "F. Rosales",
        userFull: "Florencio Jr. Rosales (System Admin)",
        action: "update",
        module: "Settings",
        record: "tenant:branding",
        ip: "192.168.1.4",
        description: "Updated tenant branding settings",
        before: { primary_color: "#7A0C0C" },
        after: { primary_color: "#8B0000" },
    },
    {
        id: 7,
        time: "09:30:01",
        day: "May 5",
        date: "2025-05-05",
        user: "J. Delas Alas",
        userFull: "John Pauleen Delas Alas (Proc Staff)",
        action: "login",
        module: "Auth",
        record: "session",
        ip: "192.168.1.12",
        description: "User logged in",
        before: null,
        after: { email: "jpdelasalas@batstate-u.edu.ph", device: "Safari / macOS" },
    },
];

const ACTION_COLORS = {
    create: { bg: "#DCF3E6", fg: "#1B7A4D" },
    update: { bg: "#DAEEFB", fg: "#1E6FA6" },
    login: { bg: "#FBEEC7", fg: "#8A6D1F" },
    deactivate: { bg: "#F9DCE1", fg: "#B02A5B" },
};

const ACTIONS = ["All actions", "create", "update", "login", "deactivate"];
const MODULES = ["All modules", "User", "Department", "Auth", "Settings"];

const controlStyle = {
    height: 42,
    border: `1px solid ${BORDER}`,
    borderRadius: 8,
    padding: "0 14px",
    fontSize: 14,
    color: INK,
    background: "#fff",
    outline: "none",
};

function ActionBadge({ action }) {
    const c = ACTION_COLORS[action] || { bg: "#eee", fg: "#333" };
    return (
        <span
            style={{
                background: c.bg,
                color: c.fg,
                borderRadius: 999,
                padding: "5px 14px",
                fontSize: 13,
                fontWeight: 600,
                display: "inline-block",
            }}
        >
            {action}
        </span>
    );
}

function ModuleBadge({ module }) {
    return <span style={{ fontWeight: 600, color: INK }}>{module}</span>;
}

function ToolbarButton({ icon, label, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                height: 42,
                padding: "0 16px",
                borderRadius: 8,
                border: "none",
                background: `linear-gradient(180deg, ${CRIMSON} 0%, ${CRIMSON} 100%)`,
                color: "#fff",
                fontWeight: 700,
                fontSize: 14,
                cursor: "pointer",
            }}
        >
            {icon}
            {label}
        </button>
    );
}

const AuditLogs = () => {
    const [search, setSearch] = useState("");
    const [actionFilter, setActionFilter] = useState("All actions");
    const [moduleFilter, setModuleFilter] = useState("All modules");
    const [date, setDate] = useState("2025-05-09");
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);

    const filtered = useMemo(() => {
        return AUDIT_EVENTS.filter((e) => {
            const matchesSearch =
                !search ||
                e.user.toLowerCase().includes(search.toLowerCase()) ||
                e.record.toLowerCase().includes(search.toLowerCase());
            const matchesAction = actionFilter === "All actions" || e.action === actionFilter;
            const matchesModule = moduleFilter === "All modules" || e.module === moduleFilter;
            return matchesSearch && matchesAction && matchesModule;
        });
    }, [search, actionFilter, moduleFilter]);

    const todaysCount = AUDIT_EVENTS.filter((e) => e.date === date).length;

    const openDetail = (event) => {
        setSelectedEvent(event);
        setModalOpen(true);
    };

    const closeDetail = () => {
        setModalOpen(false);
    };

    return (
        <TenantAdminLayout>
            <PageHeader title="Audit Logs" subtitle="Track tenant admin activity and events" />

            {/* Toolbar */}
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <div style={{ position: "relative", width: 260 }}>
                    <Search
                        size={15}
                        style={{
                            position: "absolute",
                            left: 12,
                            top: "50%",
                            transform: "translateY(-50%)",
                            color: "#a39d96",
                        }}
                    />
                    <input
                        type="text"
                        placeholder="Search user, record..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{ ...controlStyle, width: "100%", paddingLeft: 36 }}
                    />
                </div>

                <select
                    value={actionFilter}
                    onChange={(e) => setActionFilter(e.target.value)}
                    style={{ ...controlStyle, width: 150 }}
                >
                    {ACTIONS.map((a) => (
                        <option key={a} value={a}>
                            {a === "All actions" ? a : a.charAt(0).toUpperCase() + a.slice(1)}
                        </option>
                    ))}
                </select>

                <select
                    value={moduleFilter}
                    onChange={(e) => setModuleFilter(e.target.value)}
                    style={{ ...controlStyle, width: 160 }}
                >
                    {MODULES.map((m) => (
                        <option key={m} value={m}>
                            {m}
                        </option>
                    ))}
                </select>

                <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    style={{ ...controlStyle, width: 160 }}
                />

                <div style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
                    <ToolbarButton icon={<FileSpreadsheet size={15} />} label="CSV" />
                    <ToolbarButton icon={<FileText size={15} />} label="PDF" />
                </div>
            </div>

            {/* Audit table card */}
            <div
                style={{
                    background: "#fff",
                    border: `1px solid ${BORDER}`,
                    borderRadius: 12,
                    overflow: "hidden",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "16px 20px",
                        borderBottom: `1px solid ${BORDER}`,
                    }}
                >
                    <h6 style={{ margin: 0, fontWeight: 700, fontSize: 15.5, color: CRIMSON }}>
                        Audit Log -{" "}
                        {new Date(date + "T00:00:00").toLocaleDateString("en-US", {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                        })}
                    </h6>
                    <span
                        style={{
                            background: "#F9DCE1",
                            color: "#B02A5B",
                            borderRadius: 999,
                            padding: "7px 16px",
                            fontSize: 13.5,
                            fontWeight: 600,
                        }}
                    >
                        {todaysCount.toLocaleString()} events today
                    </span>
                </div>

                <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ background: `linear-gradient(180deg, ${CRIMSON} 0%, ${CRIMSON} 100%)` }}>
                                {["Date / Time", "User", "Action", "Module", "Record", "IP Address"].map((h) => (
                                    <th
                                        key={h}
                                        style={{
                                            color: "#fff",
                                            textTransform: "uppercase",
                                            letterSpacing: "0.06em",
                                            fontSize: 12.5,
                                            fontWeight: 700,
                                            textAlign: "left",
                                            padding: "14px 16px",
                                        }}
                                    >
                                        {h}
                                    </th>
                                ))}
                                <th
                                    style={{
                                        color: "#fff",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.06em",
                                        fontSize: 12.5,
                                        fontWeight: 700,
                                        textAlign: "right",
                                        padding: "14px 20px",
                                    }}
                                >
                                    Detail
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={7} style={{ textAlign: "center", color: MUTED, padding: "48px 0" }}>
                                        No matching events found.
                                    </td>
                                </tr>
                            )}
                            {filtered.map((e) => (
                                <tr key={e.id} style={{ borderBottom: "1px solid #f1f1f1" }}>
                                    <td style={{ padding: "14px 16px", color: MUTED }}>
                                        {e.day === "Today" ? e.time : e.day}
                                    </td>
                                    <td style={{ padding: "14px 16px", fontWeight: 600 }}>
                                        {e.userFull.replace(/\s*\(.*?\)\s*$/, "")}
                                    </td>
                                    <td style={{ padding: "14px 16px" }}>
                                        <ActionBadge action={e.action} />
                                    </td>
                                    <td style={{ padding: "14px 16px" }}>
                                        <ModuleBadge module={e.module} />
                                    </td>
                                    <td style={{ padding: "14px 16px" }}>
                                        <span style={{ fontWeight: 600, fontStyle: "italic", color: CRIMSON }}>
                                            {e.record}
                                        </span>
                                    </td>
                                    <td style={{ padding: "14px 16px", color: MUTED, fontStyle: "italic" }}>
                                        {e.ip}
                                    </td>
                                    <td style={{ padding: "14px 20px", textAlign: "right" }}>
                                        <button
                                            type="button"
                                            onClick={() => openDetail(e)}
                                            aria-label="View detail"
                                            style={{
                                                height: 34,
                                                padding: "0 14px",
                                                borderRadius: 8,
                                                border: "none",
                                                background: `linear-gradient(180deg, ${CRIMSON} 0%, ${CRIMSON} 100%)`,
                                                color: "#fff",
                                                fontWeight: 600,
                                                fontSize: 13,
                                                cursor: "pointer",
                                                display: "inline-flex",
                                                alignItems: "center",
                                                gap: 4,
                                            }}
                                        >
                                            View
                                            <ChevronRight size={14} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <AuditLogsModal open={modalOpen} event={selectedEvent} onClose={closeDetail} />
        </TenantAdminLayout>
    );
};

export default AuditLogs;