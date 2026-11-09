import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";

import {
    Grid,
    Building,
    PlusSquare,
    ClockHistory,
    HeartPulse,
    Sliders,
    PersonCircle,
    BoxArrowRight,
    Person
} from "react-bootstrap-icons";

const SuperAdminSidebar = ({ isOpen }) => {
    const navigate = useNavigate();
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const menu = [
        {
            title: "PLATFORM",
            items: [
                {
                    label: "Dashboard",
                    path: "/super/dashboard",
                    icon: Grid,
                },
            ],
        },

        {
            title: "TENANT MANAGEMENT",
            items: [
                {
                    label: "All Tenants",
                    path: "/super/tenants",
                    icon: Building,
                }
            ],
        },


        {
            title: "USER MANAGEMENT",
            items: [
                {
                    label: "All Users",
                    path: "/super/users",
                    icon: Person,
                },
            ],
        },

        {
            title: "MONITORING",
            items: [
                {
                    label: "Audit Logs",
                    path: "/super/logs",
                    icon: ClockHistory,
                },
                // {
                //     label: "System Health",
                //     path: "/super/health",
                //     icon: HeartPulse,
                // },
            ],
        },

        {
            title: "SYSTEM",
            items: [
                {
                    label: "Settings",
                    path: "/super/settings",
                    icon: Sliders,
                },
                {
                    label: "My Profile",
                    path: "/super/profile",
                    icon: PersonCircle,
                },
            ],
        },
    ];

    const confirmLogout = () => {
        localStorage.clear();
        navigate("/super/login", { replace: true });
    };

    return (
        <>
            <aside
                style={{
                    ...styles.sidebar,
                    width: isOpen ? "240px" : "0px",
                    minWidth: isOpen ? "240px" : "0px",
                    overflow: "hidden",
                    transition:
                        "width 0.25s ease, min-width 0.25s ease",
                }}
            >
                {/* Logo */}
                <div style={styles.logoSection}>
                    <img
                        src="/protrack-logo-v2.png"
                        alt="ProTrack"
                        style={{
                            height: "55px",
                            objectFit: "contain",
                        }}
                    />
                </div>

                {/* Navigation */}
                <nav style={styles.nav}>
                    <div style={styles.overviewLabel}>
                        OVERVIEW
                    </div>

                    {menu.map((section) => (
                        <div key={section.title}>
                            <div style={styles.sectionLabel}>
                                {section.title}
                            </div>

                            {section.items.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <NavLink
                                        key={item.path}
                                        to={item.path}
                                        style={({ isActive }) => ({
                                            ...styles.navItem,
                                            ...(isActive
                                                ? styles.navItemActive
                                                : {}),
                                        })}
                                    >
                                        <span style={styles.navIcon}>
                                            <Icon size={16} />
                                        </span>

                                        <span>{item.label}</span>
                                    </NavLink>
                                );
                            })}
                        </div>
                    ))}
                </nav>

                {/* User Footer */}
                <div style={styles.footer}>
                    <div style={styles.avatar}>SA</div>

                    <div style={styles.userInfo}>
                        <div style={styles.userName}>
                            Super Admin
                        </div>

                        <div style={styles.userRole}>
                            Platform Administrator
                        </div>
                    </div>

                    <button
                        onClick={() => setShowLogoutModal(true)}
                        style={styles.logoutBtn}
                        title="Logout"
                    >
                        <BoxArrowRight size={17} />
                    </button>
                </div>
            </aside>

            {/* Logout Confirmation Modal */}
            {showLogoutModal && (
                <div
                    style={styles.modalOverlay}
                    onClick={() => setShowLogoutModal(false)}
                >
                    <div
                        style={styles.modalBox}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={styles.modalIconWrap}>
                            <BoxArrowRight
                                size={22}
                                color="#fff"
                            />
                        </div>

                        <h5 style={styles.modalTitle}>
                            Confirm Logout
                        </h5>

                        <p style={styles.modalText}>
                            Are you sure you want to log out?
                        </p>

                        <div style={styles.modalActions}>
                            <button
                                style={styles.cancelBtn}
                                onClick={() =>
                                    setShowLogoutModal(false)
                                }
                            >
                                Cancel
                            </button>

                            <button
                                style={styles.confirmBtn}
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

const COLORS = {
    sidebar: "#111827",
    sidebarSecondary: "#1f2937",
    active: "#3730a3",
    activeHover: "#4338ca",
    text: "#f9fafb",
    subtext: "#9ca3af",
    muted: "#6b7280",
    border: "#374151",
};

const styles = {
    sidebar: {
        width: "240px",
        minWidth: "240px",
        height: "100%",
        minHeight: "100vh",
        position: "sticky",
        top: 0,

        backgroundColor: COLORS.sidebar,

        display: "flex",
        flexDirection: "column",

        fontFamily: "'Inter', 'Segoe UI', sans-serif",

        overflow: "hidden",
        flexShrink: 0,
        alignSelf: "stretch",
    },

    logoSection: {
        padding: "18px 16px",

        borderBottom: `1px solid ${COLORS.border}`,

        display: "flex",
        alignItems: "center",
    },

    nav: {
        flex: 1,

        padding: "16px 10px",

        overflowY: "auto",

        scrollbarWidth: "none",
    },

    overviewLabel: {
        color: COLORS.muted,

        fontSize: "10px",
        fontWeight: 700,

        letterSpacing: "0.08em",

        paddingLeft: "8px",
        marginBottom: "14px",
    },

    sectionLabel: {
        color: COLORS.muted,

        fontSize: "9px",
        fontWeight: 700,

        letterSpacing: "0.08em",

        paddingLeft: "8px",

        marginTop: "14px",
        marginBottom: "7px",
    },

    navItem: {
        display: "flex",
        alignItems: "center",

        gap: "10px",

        padding: "9px 12px",

        borderRadius: "8px",

        color: COLORS.text,

        textDecoration: "none",

        fontSize: "13px",

        marginBottom: "2px",

        transition: "background 0.15s",

        cursor: "pointer",
    },

    navItemActive: {
        backgroundColor: COLORS.active,

        fontWeight: 600,
    },

    navIcon: {
        opacity: 0.9,

        display: "flex",
        alignItems: "center",

        width: "18px",
    },

    footer: {
        display: "flex",
        alignItems: "center",

        gap: "10px",

        padding: "14px",

        borderTop: `1px solid ${COLORS.border}`,
    },

    avatar: {
        width: 34,
        height: 34,

        borderRadius: "50%",

        backgroundColor: COLORS.active,

        color: "#fff",

        fontWeight: 700,
        fontSize: "11px",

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
        color: COLORS.text,

        fontSize: "12.5px",
        fontWeight: 600,

        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
    },

    userRole: {
        color: COLORS.subtext,

        fontSize: "10.5px",

        marginTop: "2px",
    },

    logoutBtn: {
        background: "none",

        border: "none",

        color: COLORS.subtext,

        cursor: "pointer",

        padding: "4px",

        display: "flex",
        alignItems: "center",

        flexShrink: 0,
    },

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

        backgroundColor: "#3730a3",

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

        backgroundColor: "#3730a3",

        color: "#fff",

        fontWeight: 600,

        fontSize: "13.5px",

        cursor: "pointer",
    },
};

export default SuperAdminSidebar;