import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementStaffLayout from "../../../layouts/ProcurementStaffLayout";

import { getPRDetails } from "../../../services/procurementService";
import { createRFQ } from "../../../services/rfqService";

/* ---------- Design tokens ---------- */
const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack — matches Bootstrap's default so cards, tables,
   inputs, and buttons all render the SAME typeface as the other pages. */
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    statCard: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "18px 20px",
    },
    /* Every action button: red background, white text / icon */
    primaryBtn: {
        height: "40px",
        borderRadius: "6px",
        border: "none",
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: CRIMSON,
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },
    dateInput: {
        height: "40px",
        borderRadius: "10px",
        border: "1px solid #E8E6E1",
        padding: "0 12px",
        fontSize: "14px",
        color: "#3A3A3A",
        outline: "none",
        backgroundColor: "#FFFFFF",
        fontFamily,
        width: "100%",
        boxSizing: "border-box",
    },
    /* Closing schedule panel */
    scheduleBox: {
        display: "flex",
        alignItems: "center",
        gap: "16px",
        padding: "16px 18px",
        borderRadius: "12px",
        border: "1px solid #EBD5D5",
        backgroundColor: "#FFF8F7",
    },
    scheduleIconTile: {
        width: "48px",
        height: "48px",
        borderRadius: "12px",
        backgroundColor: "#FFFFFF",
        border: "1px solid #EBD5D5",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },
    scheduleLabel: {
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        color: CRIMSON,
        marginBottom: "2px",
        fontFamily,
    },
    scheduleDate: {
        fontSize: "1.25rem",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.25,
        fontFamily,
    },
    scheduleMeta: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        flexWrap: "wrap",