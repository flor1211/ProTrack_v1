import { useNavigate } from "react-router-dom";
import { Bell, List } from "react-bootstrap-icons";

const SupplierTopbar = ({ onToggleSidebar }) => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    return (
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
                <List size={22} />
            </button>

            {/* Right — Notif + User */}
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>

                {/* Notification Bell */}
                <button
                    onClick={() => navigate("/supplier/notifications")}
                    style={{
                        background: "none", border: "none", cursor: "pointer",
                        color: "#374151", padding: "6px", display: "flex",
                        alignItems: "center", position: "relative",
                    }}
                >
                    <Bell size={20} />
                    {/* badge */}
                    <span style={{
                        position: "absolute", top: "2px", right: "2px",
                        width: "8px", height: "8px", borderRadius: "50%",
                        backgroundColor: "#8B0000", border: "1.5px solid #fff",
                    }} />
                </button>

                {/* Divider */}
                <div style={{ width: "1px", height: "28px", backgroundColor: "#e5e7eb" }} />

                {/* User Info */}
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: "13px", fontWeight: 600, color: "#111827" }}>
                            {user?.full_name || "Pauleen Delas Alas"}
                        </div>
                        <div style={{ fontSize: "11px", color: "#6b7280" }}>
                            {user?.company || "Company A Corporation"}
                        </div>
                    </div>
                    <div style={{
                        width: 34, height: 34, borderRadius: "50%",
                        backgroundColor: "#7a1515", color: "#fff",
                        fontWeight: 700, fontSize: "14px",
                        display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                        {(user?.full_name?.[0] || "P").toUpperCase()}
                    </div>
                </div>

            </div>

        </div>
    );
};

export default SupplierTopbar;