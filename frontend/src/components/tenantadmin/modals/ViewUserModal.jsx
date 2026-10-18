import { Eye } from "lucide-react";

import {
    HoverButton,
    ModalShell,
    SectionLabel,
    FormGroup,
    UserSummaryCard,
    StatusPill,
    gridStyle,
    readOnlyValueStyle,
    outlineButtonStyle,
    formatRole,
    formatDate,
} from "./UserModalParts";

const ViewUserModal = ({ user, onClose }) => {
    if (!user) return null;

    return (
        <ModalShell
            title="User Details"
            onClose={onClose}
            footer={
                <HoverButton
                    style={outlineButtonStyle}
                    variant="outline"
                    onClick={onClose}
                >
                    Close
                </HoverButton>
            }
        >
            <UserSummaryCard user={user} />

            <SectionLabel>Account Information</SectionLabel>

            <div style={gridStyle}>
                <FormGroup label="Email Address" fullWidth>
                    <div style={readOnlyValueStyle}>{user.email || "-"}</div>
                </FormGroup>

                <FormGroup label="Username">
                    <div style={readOnlyValueStyle}>@{user.username || "-"}</div>
                </FormGroup>

                <FormGroup label="Role">
                    <div style={readOnlyValueStyle}>{formatRole(user.role)}</div>
                </FormGroup>

                <FormGroup label="Department">
                    <div style={readOnlyValueStyle}>{user.department_name || "-"}</div>
                </FormGroup>

                <FormGroup label="Account Status">
                    <div style={readOnlyValueStyle}>
                        <StatusPill active={!!user.is_active} />
                    </div>
                </FormGroup>

                <FormGroup label="Member Since" fullWidth>
                    <div style={readOnlyValueStyle}>{formatDate(user.created_at)}</div>
                </FormGroup>
            </div>
        </ModalShell>
    );
};

export default ViewUserModal;