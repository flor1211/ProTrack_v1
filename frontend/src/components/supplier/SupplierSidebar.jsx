// import { useState } from "react";
// import { NavLink, useNavigate } from "react-router-dom";
// import SidebarShell from "../../layouts/SidebarShell";
// import {
//     BoxArrowRight
// } from "react-bootstrap-icons";

// import {
//     FaHome,
//     FaBuilding,
//     FaFileAlt,
//     FaClipboardCheck,
//     FaMoneyBillWave,
//     FaBoxOpen,
//     FaCog,
//     FaBell,
// } from "react-icons/fa";

// const SupplierSidebar = ({ user, isOpen, onClose }) => {

//     const navigate = useNavigate();
//     const [showLogoutModal, setShowLogoutModal] = useState(false);

//     const menu = [

//         {
//             title: "Main",
//             items: [
//                 {
//                     label: "Dashboard",
//                     path: "/supplier/dashboard",
//                     icon: FaHome,
//                 },
//             ],
//         },

//         {
//             title: "Supplier",
//             items: [
//                 {
//                     label: "Company Profile",
//                     path: "/supplier/profile",
//                     icon: FaBuilding,
//                 },
//                 {
//                     label: "My Documents",
//                     path: "/supplier/requirements",
//                     icon: FaFileAlt,
//                 },
//             ],
//         },

//         {
//             title: "Procurement",
//             items: [
//                 {
//                     label: "RFQ Invitations",
//                     path: "/supplier/rfqs",
//                     icon: FaClipboardCheck,
//                 },
//                 {
//                     label: "My Quotations",
//                     path: "/supplier/quotations",
//                     icon: FaMoneyBillWave,
//                 },
//                 {
//                     label: "Purchase Orders",
//                     path: "/supplier/po",
//                     icon: FaBoxOpen,
//                 },
//             ],
//         },

//         {
//             title: "System",
//             items: [
//                 {
//                     label: "Notifications",
//                     path: "/supplier/notifications",
//                     icon: FaBell,
//                 },
//                 // {
//                 //     label: "Settings",
//                 //     path: "/supplier/settings",
//                 //     icon: FaCog,
//                 // },
//             ],
//         },

//     ];

//     const confirmLogout = () => {
//         localStorage.clear();
//         navigate("/supplier/login", { replace: true });
//     };

//     return (
//         <>
//             <SidebarShell isOpen={isOpen} onClose={onClose} bgColor={MAROON}>

//                 {/* Logo */}
//                 <div style={styles.logoSection}>
//                     <img
//                         src="/protrack-logo-v2.png"
//                         alt="ProTrack"
//                         style={{ height: "55px", objectFit: "contain" }}
//                     />
//                 </div>

//                 {/* Overview label + Nav */}
//                 <nav style={styles.nav}>
//                     <div style={styles.sectionLabel}>OVERVIEW</div>

//                     {menu.map((section) => (
//                         <div key={section.title}>
//                             <div style={styles.sectionLabel}>{section.title}</div>

//                             {section.items.map((item) => {
//                                 const Icon = item.icon;

//                                 return (
//                                     <NavLink
//                                         key={item.path}
//                                         to={item.path}
//                                         style={({ isActive }) => ({
//                                             ...styles.navItem,
//                                             ...(isActive ? styles.navItemActive : {}),
//                                         })}
//                                     >
//                                         <span style={styles.navIcon}>
//                                             <Icon size={16} />
//                                         </span>
//                                         <span>{item.label}</span>
//                                     </NavLink>
//                                 );
//                             })}
//                         </div>
//                     ))}
//                 </nav>

//                 {/* User Footer */}
//                 <div style={styles.footer}>
//                     <div style={styles.avatar}>P</div>
//                     <div style={styles.userInfo}>
//                         <div style={styles.userName}>{user?.first_name} {user?.last_name}</div>
//                         <div style={styles.userRole}>Supplier</div>
//                     </div>
//                     <button
//                         onClick={() => setShowLogoutModal(true)}
//                         style={styles.logoutBtn}
//                         title="Logout"
//                     >
//                         <BoxArrowRight size={17} />
//                     </button>
//                 </div>

//             </SidebarShell>

//             {/* Logout confirmation modal */}
//             {showLogoutModal && (
//                 <div style={styles.modalOverlay} onClick={() => setShowLogoutModal(false)}>
//                     <div style={styles.modalBox} onClick={(e) => e.stopPropagation()}>
//                         <div style={styles.modalIconWrap}>
//                             <BoxArrowRight size={22} color="#fff" />
//                         </div>
//                         <h5 style={styles.modalTitle}>Confirm Logout</h5>
//                         <p style={styles.modalText}>
//                             Are you sure you want to log out?
//                         </p>
//                         <div style={styles.modalActions}>
//                             <button
//                                 style={styles.cancelBtn}
//                                 onClick={() => setShowLogoutModal(false)}
//                             >
//                                 Cancel
//                             </button>
//                             <button
//                                 style={styles.confirmBtn}
//                                 onClick={confirmLogout}
//                             >
//                                 Log Out
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             )}
//         </>
//     );

// };

// const MAROON = "#3D0000";
// const MAROON2 = "#5a0a0a";
// const ACTIVE = "#7a1515";
// const TEXT = "#f0e6e6";
// const SUBTEXT = "#b08080";

// const styles = {
//     // "sidebar" style removed — SidebarShell now owns positioning.
//     logoSection: {
//         padding: "18px 16px",
//         borderBottom: `1px solid ${MAROON2}`,
//         display: "flex",
//         alignItems: "center",
//     },
//     nav: {
//         flex: 1,
//         padding: "16px 10px",
//         overflowY: "auto",
//         scrollbarWidth: "none",
//     },
//     sectionLabel: {
//         color: SUBTEXT,
//         fontSize: "10px",
//         fontWeight: 600,
//         letterSpacing: "0.08em",
//         paddingLeft: "8px",
//         marginBottom: "8px",
//     },
//     navItem: {
//         display: "flex",
//         alignItems: "center",
//         gap: "10px",
//         padding: "9px 12px",
//         borderRadius: "8px",
//         color: TEXT,
//         textDecoration: "none",
//         fontSize: "13.5px",
//         marginBottom: "2px",
//         transition: "background 0.15s",
//         cursor: "pointer",
//     },
//     navItemActive: {
//         backgroundColor: ACTIVE,
//         fontWeight: 600,
//     },
//     navIcon: {
//         opacity: 0.85,
//         display: "flex",
//         alignItems: "center",
//     },
//     footer: {
//         display: "flex",
//         alignItems: "center",
//         gap: "10px",
//         padding: "14px",
//         borderTop: `1px solid ${MAROON2}`,
//     },
//     avatar: {
//         width: 34,
//         height: 34,
//         borderRadius: "50%",
//         backgroundColor: ACTIVE,
//         color: TEXT,
//         fontWeight: 700,
//         fontSize: "14px",
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//         flexShrink: 0,
//     },
//     userInfo: {
//         flex: 1,
//         minWidth: 0,
//     },
//     userName: {
//         color: TEXT,
//         fontSize: "12.5px",
//         fontWeight: 600,
//         whiteSpace: "nowrap",
//         overflow: "hidden",
//         textOverflow: "ellipsis",
//     },
//     userRole: {
//         color: SUBTEXT,
//         fontSize: "11px",
//     },
//     logoutBtn: {
//         background: "none",
//         border: "none",
//         color: SUBTEXT,
//         cursor: "pointer",
//         padding: "4px",
//         display: "flex",
//         alignItems: "center",
//         flexShrink: 0,
//     },

//     // Modal styles
//     modalOverlay: {
//         position: "fixed",
//         top: 0,
//         left: 0,
//         right: 0,
//         bottom: 0,
//         backgroundColor: "rgba(0,0,0,0.5)",
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//         zIndex: 2000,
//     },
//     modalBox: {
//         backgroundColor: "#fff",
//         borderRadius: "12px",
//         padding: "28px 24px",
//         width: "320px",
//         textAlign: "center",
//         fontFamily: "'Inter', 'Segoe UI', sans-serif",
//         boxShadow: "0 10px 40px rgba(0,0,0,0.2)",
//     },
//     modalIconWrap: {
//         width: 48,
//         height: 48,
//         borderRadius: "50%",
//         backgroundColor: MAROON,
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//         margin: "0 auto 14px",
//     },
//     modalTitle: {
//         fontWeight: 700,
//         fontSize: "17px",
//         color: "#111827",
//         marginBottom: "6px",
//     },
//     modalText: {
//         fontSize: "13.5px",
//         color: "#6b7280",
//         marginBottom: "20px",
//     },
//     modalActions: {
//         display: "flex",
//         gap: "10px",
//         justifyContent: "center",
//     },
//     cancelBtn: {
//         flex: 1,
//         padding: "9px 0",
//         borderRadius: "8px",
//         border: "1px solid #e5e7eb",
//         backgroundColor: "#fff",
//         color: "#374151",
//         fontWeight: 600,
//         fontSize: "13.5px",
//         cursor: "pointer",
//     },
//     confirmBtn: {
//         flex: 1,
//         padding: "9px 0",
//         borderRadius: "8px",
//         border: "none",
//         backgroundColor: MAROON,
//         color: "#fff",
//         fontWeight: 600,
//         fontSize: "13.5px",
//         cursor: "pointer",
//     },
// };

// export default SupplierSidebar;

import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import SidebarShell from "../../layouts/SidebarShell";
import {
    BoxArrowRight
} from "react-bootstrap-icons";

import {
    FaHome,
    FaBuilding,
    FaFileAlt,
    FaClipboardCheck,
    FaMoneyBillWave,
    FaBoxOpen,
    FaCog,
    FaBell,
} from "react-icons/fa";

const SupplierSidebar = ({ user, isOpen, onClose }) => {

    const navigate = useNavigate();
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const menu = [

        {
            title: "Main",
            items: [
                {
                    label: "Dashboard",
                    path: "/supplier/dashboard",
                    icon: FaHome,
                },
            ],
        },

        {
            title: "Supplier",
            items: [
                {
                    label: "Company Profile",
                    path: "/supplier/profile",
                    icon: FaBuilding,
                },
                {
                    label: "My Documents",
                    path: "/supplier/requirements",
                    icon: FaFileAlt,
                },
            ],
        },

        {
            title: "Procurement",
            items: [
                {
                    label: "RFQ Invitations",
                    path: "/supplier/rfqs",
                    icon: FaClipboardCheck,
                },
                {
                    label: "My Quotations",
                    path: "/supplier/quotations",
                    icon: FaMoneyBillWave,
                },
                {
                    label: "Purchase Orders",
                    path: "/supplier/po",
                    icon: FaBoxOpen,
                },
            ],
        },

        {
            title: "System",
            items: [
                {
                    label: "Notifications",
                    path: "/supplier/notifications",
                    icon: FaBell,
                },
            ],
        },

    ];

    const confirmLogout = () => {
        localStorage.clear();
        navigate("/supplier/login", { replace: true });
    };

    return (
        <>
            <SidebarShell isOpen={isOpen} onClose={onClose} bgColor={MAROON}>

                {/* Logo */}
                <div style={styles.logoSection}>
                    <img
                        src="/protrack-logo-v2.png"
                        alt="ProTrack"
                        style={{ height: "55px", objectFit: "contain" }}
                    />
                </div>

                {/* Overview label + Nav */}
                <nav style={styles.nav}>
                    <div style={styles.sectionLabel}>OVERVIEW</div>

                    {menu.map((section) => (
                        <div key={section.title}>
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
                    <div style={styles.avatar}>P</div>
                    <div style={styles.userInfo}>
                        <div style={styles.userName}>Pauleen Delas Alas</div>
                        <div style={styles.userRole}>Procurement Supplier</div>
                    </div>
                    <button
                        onClick={() => setShowLogoutModal(true)}
                        style={styles.logoutBtn}
                        title="Logout"
                    >
                        <BoxArrowRight size={17} />
                    </button>
                </div>

            </SidebarShell>

            {/* Logout confirmation modal */}
            {showLogoutModal && (
                <div style={styles.modalOverlay} onClick={() => setShowLogoutModal(false)}>
                    <div style={styles.modalBox} onClick={(e) => e.stopPropagation()}>
                        <div style={styles.modalIconWrap}>
                            <BoxArrowRight size={22} color="#fff" />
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

const MAROON = "var(--brand-primary)";
const MAROON2 = "var(--brand-primary-border)";
const ACTIVE = "var(--brand-primary-soft)";
const TEXT = "var(--brand-primary-foreground)";
const SUBTEXT = "color-mix(in srgb, var(--brand-primary-foreground) 72%, var(--brand-primary))";

const styles = {
    // "sidebar" style removed — SidebarShell now owns positioning.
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
        fontSize: "14px",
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

    // Modal styles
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

export default SupplierSidebar;
