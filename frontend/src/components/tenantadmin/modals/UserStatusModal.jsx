import { useState } from "react";
import { UserX, UserCheck } from "lucide-react";

import { updateUserStatus } from "../../../services/superadminService";

import {
    CRIMSON,
    INK,
    MUTED,
    HoverButton,
    ModalShell,
    UserSummaryCard,
    outlineButtonStyle,
    solidButtonStyle,
    fontFamily,
    getFullName,
} from "./UserModalParts";

const UserStatusModal = ({ user, onClose, onUpdated }) => {
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    if (!user) return null;

    const isActive = user.is_active;
    const displayName = getFullName(user) || user.username;

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");

        try {
            const response = await updateUserStatus(user.id);

            if (!response?.success) {
                throw new Error(response?.message || "Failed to update user status.");
            }

            onUpdated(response.data);
        } catch (err) {
            console.error("Failed to update user status:", err);

            const backendError = err?.response?.data;

            if (backendError && typeof backendError === "object") {
                const firstError = Object.values(backendError)[0];

                if (Array.isArray(firstError)) {
                    setError(firstError[0]);
                } else {
                    setError(firstError || "Failed to update user status.");
                }
            } else {
                setError(err?.message || "Failed to update user status.");
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <ModalShell
            compact
            title={isActive ? "Deactivate User" : "Activate User"}
            onClose={onClose}
            closeDisabled={saving}
            footer={
                <>
                    <HoverButton
                        style={outlineButtonStyle}
                        variant="outline"
                        onClick={onClose}
                        disabled={saving}
                    >
                        Cancel
                    </HoverButton>

                    <HoverButton
                        style={solidButtonStyle(saving)}
                        variant="solid"
                        onClick={handleSubmit}
                        disabled={saving}
                    >
                        {saving ? (
                            "Saving..."
                        ) : (
                            <>
                                {isActive ? <UserX size={16} /> : <UserCheck size={16} />}
                                {isActive ? "Deactivate" : "Activate"}
                            </>
                        )}
                    </HoverButton>
                </>
            }
        >
            <p
                style={{
                    margin: "0 0 14px",
                    fontSize: "15px",
                    fontWeight: 700,
                    color: INK,
                    fontFamily,
                }}
            >
                {isActive ? "Deactivate this user?" : "Activate this user?"}
            </p>

            <UserSummaryCard user={user} />

            <p
                style={{
                    margin: "14px 0 0",
                    fontSize: "14px",
                    lineHeight: 1.6,
                    color: MUTED,
                    fontFamily,
                }}
            >
                {isActive ? (
                    <>
                        Are you sure you want to deactivate <strong style={{ color: INK }}>{displayName}</strong>?
                        They will no longer be able to access ProTrack.
                    </>
                ) : (
                    <>
                        Are you sure you want to activate <strong style={{ color: INK }}>{displayName}</strong>?
                        They will regain access to ProTrack.
                    </>
                )}
            </p>

            {error && (
                <div
                    style={{
                        marginTop: "16px",
                        padding: "10px 12px",
                        borderRadius: "8px",
                        backgroundColor: "#fdf0f1",
                        border: "1px solid #e3b3b8",
                        color: CRIMSON,
                        fontSize: "13px",
                        fontFamily,
                    }}
                >
                    {error}
                </div>
            )}
        </ModalShell>
    );
};

export default UserStatusModal;