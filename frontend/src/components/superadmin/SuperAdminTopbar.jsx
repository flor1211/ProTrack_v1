import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    List,
    PersonCircle,
    Gear,
    BoxArrowRight,
} from "react-bootstrap-icons";

const SuperAdminTopBar = ({ onToggleSidebar }) => {
    const navigate = useNavigate();

    const user = JSON.parse(
        localStorage.getItem("user") || "{}"
    );

    const [profileDropdownOpen, setProfileDropdownOpen] =
        useState(false);

    const [showLogoutModal, setShowLogoutModal] =
        useState(false);

    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setProfileDropdownOpen(false);
            }
        };

        document.addEventListener(
            "mousedown",
            handleClickOutside
        );

        return () => {
            document.removeEventListener(
                "mousedown",
                handleClickOutside
            );
        };
    }, []);

    const confirmLogout = () => {
        localStorage.clear();

        navigate("/login", {
            replace: true,
        });
    };

    const getInitials = () => {
        if (user?.full_name) {
            return user.full_name
                .split(" ")
                .filter(Boolean)
                .slice(0, 2)
                .map((name) => name[0])
                .join("")
                .toUpperCase();
        }

        return "SA";
    };

    return (
        <>
            <header style={styles.topbar}>

                {/* LEFT */}
                <div style={styles.leftSection}>

                    <button
                        onClick={onToggleSidebar}
                        style={styles.menuButton}
                        title="Toggle sidebar"
                    >
                        <List size={22} />
                    </button>

                    <div style={styles.titleContainer}>
                        <div style={styles.title}>
                            SuperAdmin Portal
                        </div>

                        <div style={styles.subtitle}>
                            Platform-wide administration
                        </div>
                    </div>

                </div>

                {/* RIGHT */}
                <div style={styles.rightSection}>

                    {/* System Status */}
                    <div
                        className="d-none d-md-flex"
                        style={styles.systemStatus}
                    >
                        <span style={styles.statusDot}></span>

                        <span>
                            System Operational
                        </span>
                    </div>

                    {/* Divider */}
                    <div
                        className="d-none d-sm-block"
                        style={styles.divider}
                    />

                    {/* Profile */}
                    <div
                        ref={dropdownRef}
                        style={styles.profileWrapper}
                    >
                        <button
                            onClick={() =>
                                setProfileDropdownOpen(
                                    (prev) => !prev
                                )
                            }
                            style={styles.profileButton}
                        >

                            <div
                                className="d-none d-md-block"
                                style={styles.profileText}
                            >
                                <div
                                    style={styles.userName}
                                >
                                    {user?.full_name ||
                                        "Super Admin"}
                                </div>

                                <div
                                    style={styles.userRole}
                                >
                                    Super Administrator
                                </div>
                            </div>

                            <div
                                style={styles.avatar}
                            >
                                {getInitials()}
                            </div>

                            <div
                                style={{
                                    ...styles.arrow,
                                    transform:
                                        profileDropdownOpen
                                            ? "rotate(180deg)"
                                            : "rotate(0deg)",
                                }}
                            />

                        </button>

                        {/* Dropdown */}
                        {profileDropdownOpen && (
                            <div style={styles.dropdown}>

                                <div
                                    className="d-md-none"
                                    style={styles.mobileUserInfo}
                                >
                                    <div
                                        style={styles.userName}
                                    >
                                        {user?.full_name ||
                                            "Super Admin"}
                                    </div>

                                    <div
                                        style={styles.userRole}
                                    >
                                        Super Administrator
                                    </div>
                                </div>

                                <button
                                    style={styles.dropdownItem}
                                    onClick={() => {
                                        setProfileDropdownOpen(
                                            false
                                        );

                                        navigate(
                                            "/super/profile"
                                        );
                                    }}
                                >
                                    <PersonCircle size={16} />

                                    <span>
                                        My Profile
                                    </span>
                                </button>

                                <button
                                    style={styles.dropdownItem}
                                    onClick={() => {
                                        setProfileDropdownOpen(
                                            false
                                        );

                                        navigate(
                                            "/super/settings"
                                        );
                                    }}
                                >
                                    <Gear size={16} />

                                    <span>
                                        Settings
                                    </span>
                                </button>

                                <div
                                    style={styles.dropdownDivider}
                                />

                                <button
                                    style={{
                                        ...styles.dropdownItem,
                                        color: "#dc2626",
                                    }}
                                    onClick={() =>
                                        setShowLogoutModal(
                                            true
                                        )
                                    }
                                >
                                    <BoxArrowRight
                                        size={16}
                                    />

                                    <span>
                                        Logout
                                    </span>
                                </button>

                            </div>
                        )}
                    </div>

                </div>

            </header>

            {showLogoutModal && (
                <div
                    style={styles.modalOverlay}
                    onClick={() =>
                        setShowLogoutModal(false)
                    }
                >
                    <div
                        style={styles.modalBox}
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    >

                        <div style={styles.modalIcon}>
                            <BoxArrowRight
                                size={22}
                                color="#fff"
                            />
                        </div>

                        <h5 style={styles.modalTitle}>
                            Confirm Logout
                        </h5>

                        <p style={styles.modalText}>
                            Are you sure you want to log
                            out?
                        </p>

                        <div style={styles.modalActions}>

                            <button
                                style={styles.cancelButton}
                                onClick={() =>
                                    setShowLogoutModal(
                                        false
                                    )
                                }
                            >
                                Cancel
                            </button>

                            <button
                                style={styles.logoutButton}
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

const styles = {
    topbar: {
        height: "60px",

        backgroundColor: "#ffffff",

        borderBottom: "1px solid #e5e7eb",

        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",

        padding: "0 24px",

        position: "sticky",
        top: 0,

        zIndex: 100,
    },

    leftSection: {
        display: "flex",
        alignItems: "center",
        gap: "14px",
    },

    menuButton: {
        background: "none",
        border: "none",

        cursor: "pointer",

        color: "#374151",

        padding: "6px",

        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },

    titleContainer: {
        display: "flex",
        flexDirection: "column",
    },

    title: {
        fontSize: "14px",
        fontWeight: 700,
        color: "#111827",
        lineHeight: 1.2,
    },

    subtitle: {
        fontSize: "10px",
        color: "#6b7280",
        marginTop: "3px",
    },

    rightSection: {
        display: "flex",
        alignItems: "center",
        gap: "14px",
    },

    systemStatus: {
        display: "flex",
        alignItems: "center",
        gap: "7px",

        fontSize: "10px",
        color: "#6b7280",
    },

    statusDot: {
        width: "7px",
        height: "7px",

        borderRadius: "50%",

        backgroundColor: "#10b981",

        boxShadow:
            "0 0 7px rgba(16, 185, 129, 0.5)",
    },

    divider: {
        width: "1px",
        height: "28px",

        backgroundColor: "#e5e7eb",
    },

    profileWrapper: {
        position: "relative",
    },

    profileButton: {
        background: "none",
        border: "none",

        cursor: "pointer",

        display: "flex",
        alignItems: "center",

        gap: "9px",

        padding: "4px",
    },

    profileText: {
        textAlign: "right",
    },

    userName: {
        fontSize: "13px",
        fontWeight: 600,

        color: "#111827",

        whiteSpace: "nowrap",

        maxWidth: "180px",

        overflow: "hidden",

        textOverflow: "ellipsis",
    },

    userRole: {
        fontSize: "10px",

        color: "#6b7280",

        marginTop: "2px",

        whiteSpace: "nowrap",
    },

    avatar: {
        width: "34px",
        height: "34px",

        borderRadius: "50%",

        backgroundColor: "#3730a3",

        color: "#ffffff",

        fontWeight: 700,
        fontSize: "12px",

        display: "flex",
        alignItems: "center",
        justifyContent: "center",

        flexShrink: 0,
    },

    arrow: {
        width: 0,
        height: 0,

        borderLeft: "6px solid transparent",
        borderRight: "6px solid transparent",
        borderTop: "7px solid #6b7280",

        transition: "transform 0.15s ease",

        flexShrink: 0,
    },

    dropdown: {
        position: "absolute",

        top: "calc(100% + 8px)",
        right: 0,

        width: "210px",

        backgroundColor: "#ffffff",

        border: "1px solid #e5e7eb",

        borderRadius: "10px",

        boxShadow:
            "0 8px 24px rgba(0,0,0,0.12)",

        padding: "6px",

        zIndex: 200,
    },

    mobileUserInfo: {
        padding: "9px 10px",

        borderBottom: "1px solid #f0f0f0",

        marginBottom: "4px",
    },

    dropdownItem: {
        width: "100%",

        display: "flex",
        alignItems: "center",

        gap: "9px",

        padding: "9px 10px",

        background: "none",

        border: "none",

        borderRadius: "6px",

        fontSize: "13px",

        color: "#374151",

        textAlign: "left",

        cursor: "pointer",
    },

    dropdownDivider: {
        height: "1px",

        backgroundColor: "#f0f0f0",

        margin: "5px 0",
    },

    modalOverlay: {
        position: "fixed",

        inset: 0,

        backgroundColor: "rgba(0,0,0,0.5)",

        display: "flex",
        alignItems: "center",
        justifyContent: "center",

        zIndex: 2000,
    },

    modalBox: {
        backgroundColor: "#ffffff",

        borderRadius: "12px",

        padding: "28px 24px",

        width: "320px",

        textAlign: "center",

        boxShadow:
            "0 10px 40px rgba(0,0,0,0.2)",
    },

    modalIcon: {
        width: "48px",
        height: "48px",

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

    cancelButton: {
        flex: 1,

        padding: "9px 0",

        borderRadius: "8px",

        border: "1px solid #e5e7eb",

        backgroundColor: "#ffffff",

        color: "#374151",

        fontWeight: 600,

        fontSize: "13.5px",

        cursor: "pointer",
    },

    logoutButton: {
        flex: 1,

        padding: "9px 0",

        borderRadius: "8px",

        border: "none",

        backgroundColor: "#3730a3",

        color: "#ffffff",

        fontWeight: 600,

        fontSize: "13.5px",

        cursor: "pointer",
    },
};

export default SuperAdminTopBar;