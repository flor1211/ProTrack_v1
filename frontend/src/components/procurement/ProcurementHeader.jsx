import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaBars, FaBell, FaCog, FaSignOutAlt } from "react-icons/fa";

const MAROON = "#3D0000";

const ProcurementHeader = ({ user, onToggleSidebar }) => {
    const navigate = useNavigate();
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const dropdownRef = useRef(null);

    const isHead = user?.role === "PROCUREMENT_HEAD";

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const confirmLogout = () => {
        localStorage.clear();
        navigate("/login", { replace: true });
    };

    return (
        <>
            <div style={{
                background: "#fff",
                borderBottom: "1px solid #e5e7eb",
                padding: "0 24px",
                height: "60px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                position: "sticky",
                top: 0,
                zIndex: 100,
            }}>

                {/* Left — Hamburger */}
                <button
                    onClick={onToggleSidebar}
                    style={{
                        background: "none", border: "none", cursor: "pointer",
                        color: "#374151", padding: "6px", display: "flex", alignItems: "center",
                    }}
                >
                    <FaBars size={19} />
                </button>

                {/* Right — Notif + Dropdown */}
                <div style={{ display: "flex", alignItems: "center", gap: "16px", paddingRight: "4px" }}>

                    {/* Notification Bell */}
                    <button
                        onClick={() => navigate(isHead ? "/head/notifications" : "/staff/notifications")}
                        style={{
                            background: "none", border: "none", cursor: "pointer",
                            color: "#374151", padding: "6px", display: "flex",
                            alignItems: "center", position: "relative",
                        }}
                    >
                        <FaBell size={18} />
                        <span style={{
                            position: "absolute", top: "2px", right: "2px",
                            width: "8px", height: "8px", borderRadius: "50%",
                            backgroundColor: "#8B0000", border: "1.5px solid #fff",
                        }} />
                    </button>

                    {/* Divider */}
                    <div style={{ width: "1px", height: "28px", backgroundColor: "#e5e7eb" }} className="d-none d-sm-block" />

                    {/* Manual dropdown */}
                    <div ref={dropdownRef} style={{ position: "relative" }}>
                        <button
                            onClick={() => setDropdownOpen((prev) => !prev)}
                            style={{
                                background: "none", border: "none", cursor: "pointer",
                                display: "flex", alignItems: "center", gap: "10px", padding: "4px",
                            }}
                        >
                            <div className="d-none d-md-block" style={{ textAlign: "right" }}>
                                <div style={{
                                    fontSize: "13px", fontWeight: 600, color: "#111827",
                                    whiteSpace: "nowrap", maxWidth: "180px", overflow: "hidden", textOverflow: "ellipsis",
                                }}>
                                    {user?.first_name} {user?.last_name}
                                </div>
                                <div style={{
                                    fontSize: "11px", color: "#6b7280",
                                    whiteSpace: "nowrap", maxWidth: "180px", overflow: "hidden", textOverflow: "ellipsis",
                                }}>
                                    {isHead ? "Procurement Head" : "Procurement Staff"}
                                </div>
                            </div>
                            <div style={{
                                width: 34, height: 34, borderRadius: "50%",
                                backgroundColor: "#7a1515", color: "#fff",
                                fontWeight: 700, fontSize: "13px",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                flexShrink: 0,
                            }}>
                                {(user?.first_name?.[0] ?? "")}
                                {(user?.last_name?.[0] ?? "")}
                            </div>

                            {/* Full inverted (filled) triangle */}
                            <div
                                style={{
                                    width: 0,
                                    height: 0,
                                    borderLeft: "7px solid transparent",
                                    borderRight: "7px solid transparent",
                                    borderTop: "8px solid #6b7280",
                                    transform: dropdownOpen ? "rotate(180deg)" : "rotate(0deg)",
                                    transition: "transform 0.15s ease",
                                    flexShrink: 0,
                                    marginLeft: "2px",
                                    display: "inline-block",
                                }}
                            />
                        </button>

                        {dropdownOpen && (
                            <div style={{
                                position: "absolute",
                                top: "calc(100% + 8px)",
                                right: 0,
                                backgroundColor: "#fff",
                                borderRadius: "10px",
                                boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                                border: "1px solid #e5e7eb",
                                minWidth: "190px",
                                padding: "6px",
                                zIndex: 200,
                            }}>
                                <div className="d-md-none" style={{ padding: "8px 10px", borderBottom: "1px solid #f0f0f0", marginBottom: "4px" }}>
                                    <div style={{ fontSize: "13px", fontWeight: 600, color: "#111827" }}>
                                        {user?.first_name} {user?.last_name}
                                    </div>
                                    <div style={{ fontSize: "11px", color: "#6b7280" }}>
                                        {isHead ? "Procurement Head" : "Procurement Staff"}
                                    </div>
                                </div>

                                <button
                                    onClick={() => { setDropdownOpen(false); navigate(isHead ? "/head/settings" : "/staff/settings"); }}
                                    style={dropdownItemStyle}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f9fafb"}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                                >
                                    <FaCog size={14} /> Settings
                                </button>
                                <button
                                    onClick={() => { setDropdownOpen(false); setShowLogoutModal(true); }}
                                    style={dropdownItemStyle}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f9fafb"}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                                >
                                    <FaSignOutAlt size={14} /> Logout
                                </button>
                            </div>
                        )}
                    </div>

                </div>

            </div>

            {/* Logout confirmation modal */}
            {showLogoutModal && (
                <div style={styles.modalOverlay} onClick={() => setShowLogoutModal(false)}>
                    <div style={styles.modalBox} onClick={(e) => e.stopPropagation()}>
                        <div style={styles.modalIconWrap}>
                            <FaSignOutAlt size={20} color="#fff" />
                        </div>
                        <h5 style={styles.modalTitle}>Confirm Logout</h5>
                        <p style={styles.modalText}>
                            Are you sure you want to log out?
                        </p>
                        <div style={styles.modalActions}>
                            <button
                                style={styles.cancelBtn}
                                onClick={() => setShowLogoutModal(false)}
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

const dropdownItemStyle = {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "9px 10px",
    background: "none",
    border: "none",
    borderRadius: "6px",
    fontSize: "13.5px",
    color: "#374151",
    textAlign: "left",
    cursor: "pointer",
    transition: "background-color 0.12s",
};

const styles = {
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
        color: "#fff",
        fontWeight: 600,
        fontSize: "13.5px",
        cursor: "pointer",
    },
};

export default ProcurementHeader;