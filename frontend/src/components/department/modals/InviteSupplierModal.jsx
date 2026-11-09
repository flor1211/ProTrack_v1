import { useEffect, useMemo, useState } from "react";

import {
    getVerifiedSuppliers,
    inviteSuppliers
} from "../../../services/rfqService";

import { useAlert } from "../../../contexts/useAlert";

/* ---------- Design tokens ---------- */
const CRIMSON = "var(--proc-head-primary, #8B0000)";
const PRIMARY_FOREGROUND = "var(--proc-head-foreground, #FFFFFF)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    overlay: {
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(20, 12, 12, 0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        zIndex: 1055,
        fontFamily,
    },
    dialog: {
        width: "100%",
        maxWidth: "820px",
        maxHeight: "calc(100vh - 40px)",
        backgroundColor: "#FFFFFF",
        borderRadius: "14px",
        boxShadow: "0 12px 40px rgba(0,0,0,0.22)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
    },
    header: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: "16px",
        padding: "18px 22px",
        borderBottom: `1px solid ${BORDER}`,
    },
    title: {
        margin: 0,
        fontSize: "1.15rem",
        fontWeight: 700,
        color: CRIMSON,
        fontFamily,
    },
    subtitle: {
        margin: "2px 0 0",
        fontSize: "0.85rem",
        color: MUTED,
        fontFamily,
    },
    closeBtn: {
        background: "none",
        border: "1px solid #D1D5DB",
        borderRadius: "6px",
        width: "32px",
        height: "32px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        flexShrink: 0,
    },
    body: {
        padding: "18px 22px",
        overflowY: "auto",
        flex: "1 1 auto",
    },
    notice: {
        padding: "10px 14px",
        borderRadius: "10px",
        backgroundColor: "#FFF3CD",
        color: "#8A6D00",
        fontSize: "0.85rem",
        lineHeight: 1.5,
        marginBottom: "14px",
    },
    searchWrap: {
        position: "relative",
        marginBottom: "14px",
    },
    searchIcon: {
        position: "absolute",
        left: "14px",
        top: "50%",
        transform: "translateY(-50%)",
        color: "#9A9A9A",
        pointerEvents: "none",
        display: "flex",
    },
    searchInput: {
        width: "100%",
        boxSizing: "border-box",
        height: "40px",
        borderRadius: "10px",
        border: "1px solid #E8E6E1",
        padding: "0 14px 0 36px",
        fontSize: "14px",
        color: "#3A3A3A",
        outline: "none",
        backgroundColor: "#FFFFFF",
        fontFamily,
    },
    tableScroll: {
        maxHeight: "340px",
        overflowY: "auto",
    },
    footer: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        flexWrap: "wrap",
        padding: "14px 22px",
        borderTop: `1px solid ${BORDER}`,
        backgroundColor: "#FFFFFF",
    },
    selectedCount: {
        fontSize: "0.85rem",
        fontWeight: 600,
        color: MUTED,
        fontFamily,
    },
    cancelBtn: {
        height: "40px",
        borderRadius: "6px",
        border: `1px solid ${CRIMSON}`,
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: CRIMSON,
        backgroundColor: "#FFFFFF",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },
    primaryBtn: {
        height: "40px",
        borderRadius: "6px",
        border: "none",
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: PRIMARY_FOREGROUND,
        backgroundColor: CRIMSON,
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },
};

/* ---------- Icons (inline SVG) ---------- */
const IconClose = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 6l12 12M18 6L6 18" stroke={CRIMSON} strokeWidth="2.4" strokeLinecap="round"/>
    </svg>
);

const IconSearch = () => (
    <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <circle cx="11" cy="11" r="7"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
);

const IconUserPlus = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="9" cy="8" r="3.5" stroke="#FFFFFF" strokeWidth="2"/>
        <path d="M2.5 20v-1a6 6 0 0 1 12 0v1" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round"/>
        <path d="M19 8v6M16 11h6" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round"/>
    </svg>
);

const InviteSuppliersModal = ({
    show,
    onClose,
    tenantTheme = false,
    rfqId,
    onSuccess,
    procurementMethod
}) => {

    const { showAlert } = useAlert();

    const [suppliers, setSuppliers] = useState([]);
    const [selectedSuppliers, setSelectedSuppliers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const isDirectContracting =
        String(procurementMethod || "")
            .trim()
            .toUpperCase()
            .replace(/[-\s]+/g, "_") === "DIRECT_CONTRACTING";

    useEffect(() => {
        if (show) {
            setSelectedSuppliers([]);
            setSearch("");
            fetchSuppliers();
        }
    }, [show, rfqId]);

    /* Close on Escape (not while saving) */
    useEffect(() => {
        if (!show) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === "Escape" && !saving) onClose();
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [show, saving, onClose]);

    const fetchSuppliers = async () => {

        try {

            setLoading(true);

            const response =
                await getVerifiedSuppliers(rfqId);

            const data = response?.data?.data ?? response?.data ?? [];
            setSuppliers(Array.isArray(data) ? data : []);

        } catch (error) {

            console.error(error);

            showAlert({
                type: "failed",
                title: "An error occured",
                message: "Failed to load suppliers. Please try again."
            });

        } finally {

            setLoading(false);

        }

    };

    const filteredSuppliers = useMemo(() => {
        const keyword = search.trim().toLowerCase();
        if (!keyword) return suppliers;

        return suppliers.filter((supplier) =>
            [supplier.company_name, supplier.contact_person, supplier.email]
                .filter(Boolean)
                .join(" ")
                .toLowerCase()
                .includes(keyword)
        );
    }, [suppliers, search]);

    const toggleSupplier = (supplierId) => {

        if (selectedSuppliers.includes(supplierId)) {

            setSelectedSuppliers(
                isDirectContracting
                    ? []
                    : selectedSuppliers.filter((id) => id !== supplierId)
            );

            return;
        }

        if (isDirectContracting) {

            setSelectedSuppliers([supplierId]);

            return;
        }

        setSelectedSuppliers([
            ...selectedSuppliers,
            supplierId
        ]);

    };

    const handleInvite = async () => {

        if (selectedSuppliers.length === 0) {

            showAlert({
                type: "failed",
                title: "Selection required",
                message: isDirectContracting
                    ? "Please select one supplier."
                    : "Please select at least one supplier."
            });

            return;

        }

        if (
            isDirectContracting &&
            selectedSuppliers.length !== 1
        ) {

            showAlert({
                type: "failed",
                title: "Selection required",
                message: "Please select exactly one supplier."
            });

            return;

        }

        try {

            setSaving(true);

            await inviteSuppliers(
                rfqId,
                selectedSuppliers
            );

            showAlert({
                type: "success",
                title: "Success",
                message: isDirectContracting
                    ? "Supplier selected successfully."
                    : "Supplier/s invited successfully."
            });

            onSuccess();
            onClose();

        } catch (error) {

            console.error(error);

            showAlert({
                type: "failed",
                title: "An error occured",
                message: "Failed to invite suppliers. Please try again."
            });

        } finally {

            setSaving(false);

        }

    };

    if (!show) return null;

    const canSubmit = selectedSuppliers.length > 0 && !saving;
    const colCount = 4;

    return (

        <div
            style={{
                ...styles.overlay,
                ...(tenantTheme ? {
                    "--proc-head-primary": "var(--brand-primary)",
                    "--proc-head-foreground": "var(--brand-primary-foreground)",
                } : {}),
            }}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !saving) onClose();
            }}
        >

            <div style={styles.dialog} role="dialog" aria-modal="true">

                {/* Header */}
                <div style={styles.header}>

                    <div>
                        <h5 style={styles.title}>
                            {isDirectContracting
                                ? "Select Supplier"
                                : "Invite Suppliers"}
                        </h5>
                        <p style={styles.subtitle}>
                            {isDirectContracting
                                ? "Choose the one verified supplier for this Direct Contracting RFQ."
                                : "Choose the verified suppliers who will receive this RFQ."}
                        </p>
                    </div>

                    <button
                        type="button"
                        style={styles.closeBtn}
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close"
                    >
                        <IconClose />
                    </button>

                </div>

                {/* Body */}
                <div style={styles.body}>

                    {isDirectContracting && (
                        <div style={styles.notice}>
                            Direct Contracting requires exactly one supplier.
                        </div>
                    )}

                    <div style={styles.searchWrap}>
                        <span style={styles.searchIcon}>
                            <IconSearch />
                        </span>
                        <input
                            type="text"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search company, contact, email..."
                            style={styles.searchInput}
                        />
                    </div>

                    <div className="border rounded" style={{ overflow: "hidden" }}>

                        <div style={styles.tableScroll}>

                            <table className="table align-middle mb-0">

                                <thead>

                                    <tr style={{ backgroundColor: CRIMSON }}>

                                        <th
                                            className="py-3 ps-3 text-white"
                                            style={{ backgroundColor: CRIMSON, width: "48px", position: "sticky", top: 0 }}
                                        />

                                        <th
                                            className="text-uppercase small fw-semibold py-3 text-white text-nowrap"
                                            style={{ backgroundColor: CRIMSON, position: "sticky", top: 0 }}
                                        >
                                            Company
                                        </th>

                                        <th
                                            className="text-uppercase small fw-semibold py-3 text-white text-nowrap"
                                            style={{ backgroundColor: CRIMSON, position: "sticky", top: 0 }}
                                        >
                                            Contact
                                        </th>

                                        <th
                                            className="text-uppercase small fw-semibold py-3 text-white"
                                            style={{ backgroundColor: CRIMSON, position: "sticky", top: 0 }}
                                        >
                                            Email
                                        </th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {loading ? (

                                        <tr>
                                            <td colSpan={colCount} className="text-center py-5">
                                                <div className="spinner-border" style={{ color: CRIMSON }} />
                                            </td>
                                        </tr>

                                    ) : filteredSuppliers.length === 0 ? (

                                        <tr>
                                            <td colSpan={colCount} className="text-center py-5 text-muted">
                                                <div className="fw-bold" style={{ color: "#3A3A3A" }}>
                                                    {suppliers.length === 0
                                                        ? "No verified suppliers available"
                                                        : "No suppliers match your search"}
                                                </div>
                                                <div className="small">
                                                    {suppliers.length === 0
                                                        ? "Verified suppliers will appear here once they are available."
                                                        : "Try a different keyword."}
                                                </div>
                                            </td>
                                        </tr>

                                    ) : (

                                        filteredSuppliers.map((supplier) => {

                                            const checked = selectedSuppliers.includes(supplier.id);

                                            return (

                                                <tr
                                                    key={supplier.id}
                                                    className="invite-supplier-row"
                                                    onClick={() => toggleSupplier(supplier.id)}
                                                    style={{
                                                        cursor: "pointer",
                                                        backgroundColor: checked ? "#FDF3F3" : "transparent",
                                                    }}
                                                >

                                                    <td className="ps-3">

                                                        <input
                                                            type={
                                                                isDirectContracting
                                                                    ? "radio"
                                                                    : "checkbox"
                                                            }
                                                            name={
                                                                isDirectContracting
                                                                    ? "direct-contracting-supplier"
                                                                    : undefined
                                                            }
                                                            checked={checked}
                                                            onClick={(event) => event.stopPropagation()}
                                                            onChange={() => toggleSupplier(supplier.id)}
                                                            style={{
                                                                accentColor: CRIMSON,
                                                                width: "16px",
                                                                height: "16px",
                                                                cursor: "pointer",
                                                            }}
                                                        />

                                                    </td>

                                                    <td className="fw-semibold" style={{ color: INK }}>
                                                        {supplier.company_name || "Unnamed Supplier"}
                                                    </td>

                                                    <td>
                                                        {supplier.contact_person || "-"}
                                                    </td>

                                                    <td>
                                                        {supplier.email || "-"}
                                                    </td>

                                                </tr>

                                            );

                                        })

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                </div>

                {/* Footer */}
                <div style={styles.footer}>

                    <span style={styles.selectedCount}>
                        {selectedSuppliers.length} selected
                    </span>

                    <div className="d-flex gap-2">

                        <button
                            type="button"
                            style={styles.cancelBtn}
                            onClick={onClose}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            style={{
                                ...styles.primaryBtn,
                                opacity: canSubmit ? 1 : 0.55,
                                cursor: canSubmit ? "pointer" : "not-allowed",
                            }}
                            onClick={handleInvite}
                            disabled={!canSubmit}
                        >
                            <IconUserPlus />
                            {saving
                                ? "Saving..."
                                : isDirectContracting
                                    ? "Select Supplier"
                                    : "Invite Selected Suppliers"}
                        </button>

                    </div>

                </div>

            </div>

            <style>{`
                .invite-supplier-row:hover {
                    background-color: #F7F2F2 !important;
                }
            `}</style>

        </div>

    );

};

export default InviteSuppliersModal;
