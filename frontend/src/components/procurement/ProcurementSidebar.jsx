import { useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";

import {
    FaBell,
    FaChartLine,
    FaClipboardList,
    FaCalendarAlt,
    FaFileAlt,
    FaFileInvoice,
    FaBoxOpen,
    FaBuilding,
    FaChartBar,
    FaHistory,
    FaCog,
    FaGavel,
    FaAward,
    FaSignOutAlt,
    FaUserCircle,
} from "react-icons/fa";

const Sidebar = ({ user, isOpen = true }) => {
    const navigate = useNavigate();
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const isHead = user.role === "PROCUREMENT_HEAD";
    const isStaff = user.role === "PROCUREMENT_STAFF";

    const menu = [
        {
            title: "Main",
            items: [
                {
                    label: "Dashboard",
                    path: isHead ? "/head/dashboard" : "/staff/dashboard",
                    icon: FaChartLine,
                },
            ],
        },

        {
            title: "Planning",
            items: isHead
                ? [
                    { label: "Fiscal Years", path: "/head/fy", icon: FaCalendarAlt },
                    { label: "Department Budgets", path: "/head/budgets", icon: FaClipboardList },
                    { label: "PPMP", path: "/head/ppmps", icon: FaCalendarAlt },
                    { label: "APP", path: "/head/apps", icon: FaClipboardList },
                ]
                : [
                    { label: "PPMP", path: "/staff/ppmps", icon: FaCalendarAlt },
                    { label: "APP", path: "/staff/apps", icon: FaClipboardList },
                ],
        },

        {
            title: "Procurement",
            items: isHead
                ? [
                    { label: "Purchase Request Approvals", path: "/head/pr", icon: FaFileAlt },
                    { label: "RFQ Management", path: "/head/rfq", icon: FaFileInvoice },
                    { label: "Award Recommendation", path: "/head/recommendations", icon: FaGavel },
                    { label: "Awards", path: "/head/awarded", icon: FaAward },
                    { label: "Purchase Orders", path: "/head/po", icon: FaBoxOpen },
                ]
                : [
                    { label: "Purchase Requests", path: "/staff/pr", icon: FaFileAlt },
                    { label: "RFQs", path: "/staff/rfq", icon: FaFileInvoice, },
                    // { label: "Purchase Orders", path: "/staff/purchase-orders", icon: FaBoxOpen, },
                ],
        },

        {
            title: "Suppliers",
            items: isHead
                ? [{ label: "Supplier", path: "/head/suppliers", icon: FaBuilding }]
                : [{ label: "Supplier", path: "/staff/suppliers", icon: FaBuilding }],
        },

        {
            title: "Reports",
            items: isHead
                ? [
                    { label: "Analytics", path: "/head/analytics", icon: FaChartBar },
                ]
                : [
                    { label: "Analytics", path: "/staff/analytics", icon: FaChartBar },
                ],
        },

        {
            title: "System",
            items: [
                {
                    label: "My Profile",
                    path: isHead ? "/head/profile" : "/staff/profile",
                    icon: FaUserCircle,
                },
                {
                    label: "Notifications",
                    path: isHead ? "/head/notifications" : "/staff/notifications",
                    icon: FaBell,
                },
                {
                    label: "Audit Logs",
                    path: isHead ? "/head/logs" : "/staff/logs",
                    icon: FaHistory,
                },

            ],
        },
    ];

    const confirmLogout = () => {
        localStorage.clear();
        navigate("/login", { replace: true });
    };

    return (
        <>
            <aside className="tenant-portal-sidebar" style={{
                ...styles.sidebar,
                width: isOpen ? "240px" : "0px",
                minWidth: isOpen ? "240px" : "0px",
                overflow: "hidden",
                transition: "width 0.25s ease, min-width 0.25s ease",
            }}>

                {/* Logo */}
                <div style={styles.logoSection}>
                    <img
                        src="/protrack-logo-v2.png"
                        alt="ProTrack"
                        style={{ height: "55px", objectFit: "contain" }}
                    />
                </div>

                {/* Nav */}
                <nav style={styles.nav}>
                    {menu.map((section) => (
                        <div key={section.title} style={styles.section}>
                            <div style={styles.sectionLabel}>{section.title}</div>

                            {section.items.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <NavLink
                                        key={item.path}
                                        to={item.path}
                                        style={({ isActive }) => ({
                                            ...styles.navItem,
                                            ...(isActive ? styles.navItemActive : {}),
                                        })}
                                    >
                                        <span style={styles.navIcon}><Icon size={17} /></span>
                                        <span>{item.label}</span>

                                        {item.badge && (
                                            <span style={styles.navBadge}>{item.badge}</span>
                                        )}
                                    </NavLink>
                                );
                            })}
                        </div>
                    ))}
                </nav>

                {/* User Footer */}
                <div style={styles.footer}>
                    <div style={styles.avatar}>
                        {(user?.first_name?.[0] ?? "")}
                        {(user?.last_name?.[0] ?? "")}
                    </div>
                    <div style={styles.userInfo}>
                        <div style={styles.userName}>
                            {user?.first_name} {user?.last_name}
                        </div>
                        <div style={styles.userRole}>
                            {isHead ? "Procurement Head" : "Procurement Staff"}
                        </div>
                    </div>
                    <button
                        onClick={() => setShowLogoutModal(true)}
                        className="tenant-sidebar-logout"
                        style={styles.logoutBtn}
                        title="Logout"
                    >
                        <FaSignOutAlt size={16} />
                    </button>
                </div>

            </aside>

            {/* Logout confirmation modal */}
            {showLogoutModal && (
                <div style={modalStyles.modalOverlay} onClick={() => setShowLogoutModal(false)}>
                    <div style={modalStyles.modalBox} onClick={(e) => e.stopPropagation()}>
                        <div style={modalStyles.modalIconWrap}>
                            <FaSignOutAlt size={20} color="var(--brand-primary-foreground)" />
                        </div>
                        <h5 style={modalStyles.modalTitle}>Confirm Logout</h5>
                        <p style={modalStyles.modalText}>
                            Are you sure you want to log out?
                        </p>
                        <div style={modalStyles.modalActions}>
                            <button
                                style={modalStyles.cancelBtn}
                                onClick={() => setShowLogoutModal(false)}
                            >
                                Cancel
                            </button>
                            <button
                                style={modalStyles.confirmBtn}
                                onClick={confirmLogout}
                            >
                                Log Out
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

const MAROON = "var(--brand-primary)";
const MAROON2 = "var(--brand-primary-border)";
const ACTIVE = "var(--brand-primary-soft)";
const TEXT = "var(--brand-primary-foreground)";
const SUBTEXT = "color-mix(in srgb, var(--brand-primary-foreground) 72%, var(--brand-primary))";

const styles = {
    sidebar: {
        width: "240px",
        minWidth: "240px",
        height: "100%",
        minHeight: "100vh",
        position: "sticky",
        top: 0,
        backgroundColor: MAROON,
        display: "flex",
        flexDirection: "column",
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
        overflow: "hidden",
        flexShrink: 0,
        alignSelf: "stretch",
    },
    logoSection: {
        padding: "18px 16px",
        borderBottom: `1px solid ${MAROON2}`,
        display: "flex",
        alignItems: "center",
    },
    nav: {
        flex: 1,
        padding: "16px 10px",
        overflowY: "auto",
        scrollbarWidth: "none",
    },
    section: {
        marginBottom: "18px",
    },
    sectionLabel: {
        color: SUBTEXT,
        fontSize: "10px",
        fontWeight: 600,
        letterSpacing: "0.08em",
        paddingLeft: "8px",
        marginBottom: "8px",
    },
    navItem: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "9px 12px",
        borderRadius: "8px",
        color: TEXT,
        textDecoration: "none",
        fontSize: "13.5px",
        marginBottom: "2px",
        transition: "background 0.15s",
        cursor: "pointer",
    },
    navItemActive: {
        backgroundColor: ACTIVE,
        color: "var(--text-primary)",
        fontWeight: 600,
    },
    navIcon: {
        opacity: 0.85,
        display: "flex",
        alignItems: "center",
    },
    navBadge: {
        marginLeft: "auto",
        backgroundColor: ACTIVE,
        color: "var(--text-primary)",
        fontSize: "10.5px",
        fontWeight: 700,
        borderRadius: "10px",
        padding: "1px 7px",
    },
    footer: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "14px",
        borderTop: `1px solid ${MAROON2}`,
    },
    avatar: {
        width: 34,
        height: 34,
        borderRadius: "50%",
        backgroundColor: MAROON,
        color: TEXT,
        fontWeight: 700,
        fontSize: "13px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },
    userInfo: {
        flex: 1,
        minWidth: 0,
    },
    userName: {
        color: TEXT,
        fontSize: "12.5px",
        fontWeight: 600,
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
    },
    userRole: {
        color: SUBTEXT,
        fontSize: "11px",
    },
    logoutBtn: {
        background: "none",
        border: "none",
        color: SUBTEXT,
        cursor: "pointer",
        padding: "4px",
        display: "flex",
        alignItems: "center",
        flexShrink: 0,
    },
};

const modalStyles = {
    modalOverlay: {
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 2000,
    },
    modalBox: {
        backgroundColor: "#fff",
        borderRadius: "12px",
        padding: "28px 24px",
        width: "320px",
        textAlign: "center",
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
        boxShadow: "0 10px 40px rgba(0,0,0,0.2)",
    },
    modalIconWrap: {
        width: 48,
        height: 48,
        borderRadius: "50%",
        backgroundColor: MAROON,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 14px",
    },
    modalTitle: {
        fontWeight: 700,
        fontSize: "17px",
        color: "#111827",
        marginBottom: "6px",
    },
    modalText: {
        fontSize: "13.5px",
        color: "#6b7280",
        marginBottom: "20px",
    },
    modalActions: {
        display: "flex",
        gap: "10px",
        justifyContent: "center",
    },
    cancelBtn: {
        flex: 1,
        padding: "9px 0",
        borderRadius: "8px",
        border: "1px solid #e5e7eb",
        backgroundColor: "#fff",
        color: "#374151",
        fontWeight: 600,
        fontSize: "13.5px",
        cursor: "pointer",
    },
    confirmBtn: {
        flex: 1,
        padding: "9px 0",
        borderRadius: "8px",
        border: "none",
        backgroundColor: MAROON,
        color: "var(--brand-primary-foreground)",
        fontWeight: 600,
        fontSize: "13.5px",
        cursor: "pointer",
    },
};

export default Sidebar;
