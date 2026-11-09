import { useEffect, useRef, useState } from "react";

import ProcurementStaffLayout from '../../layouts/ProcurementStaffLayout';
import ProcurementHeadLayout from "../../layouts/ProcurementHeadLayout";
import DepartmentLayout from "../../layouts/DepartmentLayout";
import TenantAdminLayout from "../../layouts/TenantAdminLayout";
import BACLayout from "../../layouts/BACLayout";

import PageHeader from "../../components/procurement/ProcurementPageHeader";

import { useAuth } from '../../contexts/AuthContext';

import {
    getAuditLogs,
    getAuditLogSummary,
    getAuditLogFilters,
} from '../../services/auditLogService';

/* ---------- Design tokens (same as the RFQ pages) ---------- */
const CRIMSON = "var(--shared-page-primary, #8B0000)";
const EXPORT_CRIMSON = "#8B0000";
const SHARED_FOREGROUND = "var(--shared-page-foreground, #fff)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack — matches Bootstrap's default so table, inputs,
   selects, and buttons all render the SAME typeface as the other pages. */
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {

    /* ---------- KPI cards ---------- */
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "16px",
        marginTop: "8px",
        marginBottom: "16px",
    },

    statCard: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#FFFFFF",
        padding: "18px 20px",
    },

    statHeader: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        marginBottom: "14px",
    },

    statLabel: {
        fontSize: "12px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: CRIMSON,
        margin: 0,
        fontFamily,
    },

    statValueRow: {
        display: "flex",
        alignItems: "baseline",
        gap: "8px",
        flexWrap: "wrap",
    },

    statValue: {
        fontSize: "28px",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.1,
        margin: 0,
        fontFamily,
    },

    statSubtext: {
        display: "flex",
        alignItems: "center",
        gap: "4px",
        fontSize: "12.5px",
        color: MUTED,
        margin: 0,
        fontFamily,
    },

    /* ---------- Search / Filter bar ---------- */
    searchBar: {
        backgroundColor: "#FFFFFF",
        borderRadius: "14px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
        border: "1px solid #F0F0F0",
        padding: "16px 20px",
        marginBottom: "16px",
        display: "flex",
        alignItems: "center",
        gap: "12px",
        flexWrap: "nowrap",
        overflowX: "auto",
    },

    searchInputWrap: {
        position: "relative",
        flex: "1 1 200px",
        minWidth: "160px",
        maxWidth: "280px",
    },

    searchIcon: {
        position: "absolute",
        left: "14px",
        top: "50%",
        transform: "translateY(-50%)",
        color: "#9A9A9A",
        pointerEvents: "none",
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

    select: {
        height: "40px",
        width: "auto",
        minWidth: "130px",
        maxWidth: "160px",
        flexShrink: 0,
        borderRadius: "10px",
        border: "1px solid #E8E6E1",
        padding: "0 12px",
        fontSize: "14px",
        color: "#3A3A3A",
        outline: "none",
        backgroundColor: "#FFFFFF",
        fontFamily,
        cursor: "pointer",
    },

    dateFieldWrap: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        flexShrink: 0,
    },

    dateLabel: {
        fontSize: "13px",
        color: MUTED,
        fontWeight: 600,
        whiteSpace: "nowrap",
        fontFamily,
    },

    dateInput: {
        height: "40px",
        width: "150px",
        borderRadius: "10px",
        border: "1px solid #E8E6E1",
        padding: "0 12px",
        fontSize: "14px",
        color: "#3A3A3A",
        outline: "none",
        backgroundColor: "#FFFFFF",
        fontFamily,
    },

    /* Every action button: red background, white text / icon */
    exportWrap: {
        marginLeft: "auto",
        flexShrink: 0,
        position: "relative",
    },

    exportBtn: {
        height: "40px",
        borderRadius: "6px",
        border: "none",
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: SHARED_FOREGROUND,
        backgroundColor: CRIMSON,
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },

    /* Fixed so the dropdown is not clipped by the scrolling filter bar */
    exportMenu: {
        position: "fixed",
        minWidth: "210px",
        backgroundColor: "#FFFFFF",
        border: `1px solid ${BORDER}`,
        borderRadius: "10px",
        boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
        padding: "6px",
        zIndex: 1050,
    },

    exportMenuItem: {
        display: "block",
        width: "100%",
        textAlign: "left",
        background: "none",
        border: "none",
        borderRadius: "6px",
        padding: "9px 12px",
        fontSize: "14px",
        color: "#3A3A3A",
        fontFamily,
        cursor: "pointer",
    },

    tableHeader: {
        backgroundColor: CRIMSON,
        color: SHARED_FOREGROUND,
    },

    /* Default pill (same size / weight as the RFQ status pills) */
    actionBadge: {
        backgroundColor: "#EAEAEA",
        color: "#555555",
        fontWeight: 600,
        fontSize: "0.75rem",
        whiteSpace: "nowrap",
    },

};

/* ---------- Icons (inline SVG, same style as the RFQ pages) ---------- */
const IconActivity = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 6h16M4 12h16M4 18h10" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="20" cy="18" r="1.4" fill={CRIMSON} />
    </svg>
);

const IconClock = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke={CRIMSON} strokeWidth="1.7" />
        <path d="M12 7v5l3.5 2" stroke={CRIMSON} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconAI = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path
            d="M12 2c.5 4 1.3 6.7 2.6 8.4C15.9 12.1 18.2 13 22 13.5c-3.8.5-6.1 1.4-7.4 3.1C13.3 18.3 12.5 21 12 25c-.5-4-1.3-6.7-2.6-8.4C8.1 14.9 5.8 14 2 13.5c3.8-.5 6.1-1.4 7.4-3.1C10.7 8.7 11.5 6 12 2z"
            fill={CRIMSON}
        />
    </svg>
);

const IconDocument = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke={CRIMSON} strokeWidth="1.7" />
        <path d="M9 4V3.5A1.5 1.5 0 0110.5 2h3A1.5 1.5 0 0115 3.5V4" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round" />
        <path d="M9 13.5l2 2 4-4.5" stroke={CRIMSON} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconSearch = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="7" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
);

const IconExport = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3v12m0 0l-4-4m4 4l4-4" stroke={SHARED_FOREGROUND} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke={SHARED_FOREGROUND} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconChevron = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 9l6 6 6-6" stroke={SHARED_FOREGROUND} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

/* =====================================================================
   Export helpers (no external libraries needed)
   - CSV: opens cleanly in Excel (UTF-8 with BOM)
   - PDF: opens a styled print report -> choose "Save as PDF"
   ===================================================================== */
const escapeHtml = (value) =>
    String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

const buildCsvBlob = (headers, rows) => {
    const csv = [headers, ...rows]
        .map((row) =>
            row
                .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
                .join(",")
        )
        .join("\r\n");

    return new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
};

/* ---------- Styled Excel (.xlsx) — an .xlsx is a ZIP of XML ---------- */
const CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) {
            c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        }
        table[n] = c >>> 0;
    }
    return table;
})();

const crc32 = (bytes) => {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
        c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
};

/* Minimal ZIP writer (stored, no compression) */
const buildZip = (files, mimeType) => {
    const encoder = new TextEncoder();
    const chunks = [];
    const central = [];
    let offset = 0;

    files.forEach(({ name, content }) => {
        const nameBytes = encoder.encode(name);
        const data = encoder.encode(content);
        const crc = crc32(data);

        const local = new Uint8Array(30 + nameBytes.length);
        const lv = new DataView(local.buffer);
        lv.setUint32(0, 0x04034b50, true);
        lv.setUint16(4, 20, true);
        lv.setUint16(6, 0x0800, true);
        lv.setUint16(8, 0, true);
        lv.setUint16(10, 0, true);
        lv.setUint16(12, 0x21, true);
        lv.setUint32(14, crc, true);
        lv.setUint32(18, data.length, true);
        lv.setUint32(22, data.length, true);
        lv.setUint16(26, nameBytes.length, true);
        lv.setUint16(28, 0, true);
        local.set(nameBytes, 30);
        chunks.push(local, data);

        const entry = new Uint8Array(46 + nameBytes.length);
        const ev = new DataView(entry.buffer);
        ev.setUint32(0, 0x02014b50, true);
        ev.setUint16(4, 20, true);
        ev.setUint16(6, 20, true);
        ev.setUint16(8, 0x0800, true);
        ev.setUint16(10, 0, true);
        ev.setUint16(12, 0, true);
        ev.setUint16(14, 0x21, true);
        ev.setUint32(16, crc, true);
        ev.setUint32(20, data.length, true);
        ev.setUint32(24, data.length, true);
        ev.setUint16(28, nameBytes.length, true);
        ev.setUint32(42, offset, true);
        entry.set(nameBytes, 46);
        central.push(entry);

        offset += local.length + data.length;
    });

    const centralSize = central.reduce((total, entry) => total + entry.length, 0);
    const end = new Uint8Array(22);
    const endView = new DataView(end.buffer);
    endView.setUint32(0, 0x06054b50, true);
    endView.setUint16(8, files.length, true);
    endView.setUint16(10, files.length, true);
    endView.setUint32(12, centralSize, true);
    endView.setUint32(16, offset, true);

    return new Blob([...chunks, ...central, end], { type: mimeType });
};

const XML_HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const SHEET_NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const REL_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const PKG_REL_NS = "http://schemas.openxmlformats.org/package/2006/relationships";
const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/* Date -> Excel serial (local time, with the time of day as the fraction) */
const toExcelDateTime = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;

    return (date.getTime() - date.getTimezoneOffset() * 60000) / 86400000 + 25569;
};

/*
   columns: [{ header, width, kind }]
     kind: "datetime" | "text" | "wrap" | "status"
     status cells are { text, bg, color }
*/
const buildXlsxBlob = ({ sheetName, columns, rows }) => {
    const colLetter = (i) => String.fromCharCode(65 + i);
    const lastRow = rows.length + 1;
    const lastCol = colLetter(columns.length - 1);
    const argb = (hex) => `FF${hex.replace("#", "").toUpperCase()}`;

    /* One extra font + fill + cell style per distinct status color pair */
    const statusKeys = [];
    rows.forEach((row) =>
        columns.forEach((col, i) => {
            if (col.kind === "status") {
                const key = `${row[i].bg}|${row[i].color}`;
                if (!statusKeys.includes(key)) statusKeys.push(key);
            }
        })
    );

    const BASE_XFS = 4; /* 0 default, 1 header, 2 text, 3 datetime, 4 wrapped text */
    const statusXf = (cell) => BASE_XFS + 1 + statusKeys.indexOf(`${cell.bg}|${cell.color}`);

    const statusFonts = statusKeys
        .map((key) => `<font><b/><sz val="11"/><color rgb="${argb(key.split("|")[1])}"/><name val="Calibri"/></font>`)
        .join("");
    const statusFills = statusKeys
        .map((key) => `<fill><patternFill patternType="solid"><fgColor rgb="${argb(key.split("|")[0])}"/><bgColor indexed="64"/></patternFill></fill>`)
        .join("");
    const statusXfs = statusKeys
        .map((_, i) => `<xf numFmtId="0" fontId="${3 + i}" fillId="${3 + i}" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>`)
        .join("");

    const stylesXml = `${XML_HEAD}
<styleSheet xmlns="${SHEET_NS}">
<numFmts count="1"><numFmt numFmtId="164" formatCode="mmm dd, yyyy h:mm AM/PM"/></numFmts>
<fonts count="${3 + statusKeys.length}">
<font><sz val="11"/><name val="Calibri"/></font>
<font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><name val="Calibri"/></font>
${statusFonts}
</fonts>
<fills count="${3 + statusKeys.length}">
<fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF8B0000"/><bgColor indexed="64"/></patternFill></fill>
${statusFills}
</fills>
<borders count="2">
<border><left/><right/><top/><bottom/><diagonal/></border>
<border>
<left style="thin"><color rgb="FFBFBFBF"/></left>
<right style="thin"><color rgb="FFBFBFBF"/></right>
<top style="thin"><color rgb="FFBFBFBF"/></top>
<bottom style="thin"><color rgb="FFBFBFBF"/></bottom>
<diagonal/>
</border>
</borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="${BASE_XFS + 1 + statusKeys.length}">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="164" fontId="2" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
${statusXfs}
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

    const textCell = (ref, style, value) =>
        `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${escapeHtml(value)}</t></is></c>`;
    const numberCell = (ref, style, value) =>
        `<c r="${ref}" s="${style}"><v>${value}</v></c>`;

    const headerXml =
        `<row r="1" ht="30" customHeight="1">` +
        columns.map((col, i) => textCell(`${colLetter(i)}1`, 1, col.header)).join("") +
        `</row>`;

    const bodyXml = rows
        .map((row, rowIndex) => {
            const r = rowIndex + 2;

            const cells = columns
                .map((col, i) => {
                    const ref = `${colLetter(i)}${r}`;
                    const value = row[i];

                    switch (col.kind) {
                        case "datetime": {
                            const serial = value ? toExcelDateTime(value) : null;
                            return serial === null
                                ? textCell(ref, 2, "-")
                                : numberCell(ref, 3, serial);
                        }
                        case "wrap":
                            return textCell(ref, 4, value ?? "-");
                        case "status":
                            return textCell(ref, statusXf(value), value.text);
                        default:
                            return textCell(ref, 2, value ?? "-");
                    }
                })
                .join("");

            return `<row r="${r}">${cells}</row>`;
        })
        .join("");

    const sheetXml = `${XML_HEAD}
<worksheet xmlns="${SHEET_NS}">
<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="20"/>
<cols>${columns.map((col, i) => `<col min="${i + 1}" max="${i + 1}" width="${col.width}" customWidth="1"/>`).join("")}</cols>
<sheetData>${headerXml}${bodyXml}</sheetData>
<autoFilter ref="A1:${lastCol}${lastRow}"/>
</worksheet>`;

    const workbookXml = `${XML_HEAD}
<workbook xmlns="${SHEET_NS}" xmlns:r="${REL_NS}">
<sheets><sheet name="${escapeHtml(sheetName)}" sheetId="1" r:id="rId1"/></sheets>
<definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">'${escapeHtml(sheetName)}'!$A$1:$${lastCol}$${lastRow}</definedName></definedNames>
</workbook>`;

    const workbookRels = `${XML_HEAD}
<Relationships xmlns="${PKG_REL_NS}">
<Relationship Id="rId1" Type="${REL_NS}/worksheet" Target="worksheets/sheet1.xml"/>
<Relationship Id="rId2" Type="${REL_NS}/styles" Target="styles.xml"/>
</Relationships>`;

    const rootRels = `${XML_HEAD}
<Relationships xmlns="${PKG_REL_NS}">
<Relationship Id="rId1" Type="${REL_NS}/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

    const contentTypes = `${XML_HEAD}
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

    return buildZip(
        [
            { name: "[Content_Types].xml", content: contentTypes },
            { name: "_rels/.rels", content: rootRels },
            { name: "xl/workbook.xml", content: workbookXml },
            { name: "xl/_rels/workbook.xml.rels", content: workbookRels },
            { name: "xl/styles.xml", content: stylesXml },
            { name: "xl/worksheets/sheet1.xml", content: sheetXml },
        ],
        XLSX_MIME
    );
};

/* Excel columns (the Excel file also carries the Record ID) */
const xlsxColumns = [
    { header: "Date & Time", width: 26, kind: "datetime" },
    { header: "User", width: 28, kind: "text" },
    { header: "Role", width: 26, kind: "text" },
    { header: "Module", width: 30, kind: "text" },
    { header: "Action", width: 28, kind: "status" },
    { header: "Description", width: 80, kind: "wrap" },
    { header: "Record ID", width: 40, kind: "text" },
];

/* Columns used by both the CSV and PDF exports.
   kind: "bold" | "text" | "status"  (status cells are { text, bg, color }) */
const exportColumns = [
    { header: "Date & Time", kind: "bold" },
    { header: "User", kind: "text" },
    { header: "Role", kind: "text" },
    { header: "Module", kind: "text" },
    { header: "Action", kind: "status" },
    { header: "Description", kind: "text" },
];

/* Opens the browser print dialog with a styled report (choose "Save as PDF") */
const printReport = ({ title, columns, rows, brandColor = EXPORT_CRIMSON, brandForeground = "#fff" }) => {
    const generated = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });

    const bodyHtml = rows
        .map(
            (row) =>
                `<tr>${columns
                    .map((col, i) => {
                        const value = row[i];

                        if (col.kind === "status") {
                            return `<td><span class="badge" style="background:${value.bg};color:${value.color}">${escapeHtml(value.text)}</span></td>`;
                        }

                        return `<td class="${col.kind === "bold" ? "bold" : ""}">${escapeHtml(value ?? "-")}</td>`;
                    })
                    .join("")}</tr>`
        )
        .join("");

    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
    @page { size: A4 landscape; margin: 14mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { margin: 0; font-family: ${fontFamily}; color: ${INK}; }
    h1 { margin: 0 0 4px; font-size: 20px; color: ${brandColor}; }
    .meta { margin: 0 0 14px; font-size: 12px; color: ${MUTED}; }
    table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
    thead { display: table-header-group; }
    th { background: ${brandColor}; color: ${brandForeground}; text-transform: uppercase; font-size: 10.5px;
         letter-spacing: 0.03em; padding: 9px 8px; border: 1px solid ${brandColor}; text-align: left; }
    td { padding: 7px 8px; border: 1px solid ${BORDER}; vertical-align: middle; }
    tr { page-break-inside: avoid; }
    tbody tr:nth-child(even) td { background: #FAF8F6; }
    td.bold { font-weight: 700; white-space: nowrap; }
    td.center { text-align: center; }
    .badge { display: inline-block; padding: 4px 11px; border-radius: 999px; font-size: 10px; font-weight: 700; white-space: nowrap; }
</style>
</head>
<body>
    <h1>${escapeHtml(title)}</h1>
    <p class="meta">Generated ${escapeHtml(generated)} &nbsp;|&nbsp; ${rows.length} record${rows.length === 1 ? "" : "s"}</p>
    <table>
        <thead><tr>${columns.map((col) => `<th>${escapeHtml(col.header)}</th>`).join("")}</tr></thead>
        <tbody>${bodyHtml}</tbody>
    </table>
</body>
</html>`;

    const iframe = document.createElement("iframe");
    iframe.style.cssText =
        "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;";
    document.body.appendChild(iframe);

    const frameDoc = iframe.contentWindow.document;
    frameDoc.open();
    frameDoc.write(html);
    frameDoc.close();

    const cleanup = () => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    };

    iframe.contentWindow.onafterprint = cleanup;

    setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        setTimeout(cleanup, 60000);
    }, 300);
};

/* ---------- Formatters ---------- */
const formatModule = (module) => {
    if (!module) return "-";

    return module
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

const formatAction = (action) => {
    if (!action) return "-";

    return action.replaceAll("_", " ");
};

const formatDateTime = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
};

/* ---------- Shared components ---------- */
const StatCard = ({ icon, label, value, subtext }) => (
    <div style={styles.statCard}>
        <div style={styles.statHeader}>
            {icon}
            <p style={styles.statLabel}>{label}</p>
        </div>
        <div style={styles.statValueRow}>
            <p style={styles.statValue}>{value}</p>
            <p style={styles.statSubtext}>{subtext}</p>
        </div>
    </div>
);

/* Same label / value look as the RFQ InfoField */
const InfoField = ({ label, children, cols = "col-md-6", plain = false }) => (
    <div className={cols}>
        <div
            className="text-uppercase small fw-bold mb-1"
            style={{ letterSpacing: "0.5px", color: MUTED }}
        >
            {label}
        </div>

        <div
            className={plain ? "" : "fw-bold"}
            style={{ color: "#000000", lineHeight: 1.6 }}
        >
            {children}
        </div>
    </div>
);

const Th = ({ children, className = "" }) => (
    <th
        className={`text-uppercase small fw-semibold py-3 text-nowrap ${className}`}
        style={styles.tableHeader}
    >
        {children}
    </th>
);

const AuditLogs = () => {

    const { user } = useAuth();

    const [logs, setLogs] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [summary, setSummary] = useState({
        total_activities: 0,
        today_activities: 0,
        ai_activities: 0,
        procurement_actions: 0,
    });

    const [filterOptions, setFilterOptions] = useState({
        modules: [],
        actions: [],
        roles: [],
    });

    const [loading, setLoading] = useState(true);
    const [summaryLoading, setSummaryLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [moduleFilter, setModuleFilter] = useState("ALL");
    const [actionFilter, setActionFilter] = useState("ALL");
    const [roleFilter, setRoleFilter] = useState("ALL");

    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [selectedLog, setSelectedLog] = useState(null);

    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [currentPage, setCurrentPage] = useState(1);

    const [exportOpen, setExportOpen] = useState(false);
    const [exportMenuPos, setExportMenuPos] = useState({ top: 0, right: 0 });
    const [exporting, setExporting] = useState(false);
    const exportMenuRef = useRef(null);
    const exportMenuListRef = useRef(null);

    const pageSize = 10;

    const fetchAuditLogs = async () => {
        try {
            setLoading(true);
            setError("");

            const params = {
                page: currentPage,
                page_size: pageSize,
            };

            if (debouncedSearch) params.search = debouncedSearch;
            if (moduleFilter !== "ALL") params.module = moduleFilter;
            if (actionFilter !== "ALL") params.action = actionFilter;
            if (roleFilter !== "ALL") params.role = roleFilter;
            if (dateFrom) params.date_from = dateFrom;
            if (dateTo) params.date_to = dateTo;

            const response = await getAuditLogs(params);
            const data = response.data;

            setLogs(data?.data || []);
            setTotalCount(data?.count || 0);
            setTotalPages(data?.total_pages || 0);
        } catch (error) {
            console.error("Failed to load audit logs:", error);
            setError(error.response?.data?.message || "Unable to load audit logs.");
            setLogs([]);
            setTotalCount(0);
            setTotalPages(0);
        } finally {
            setLoading(false);
        }
    };

    const fetchSummary = async () => {
        try {
            setSummaryLoading(true);
            const response = await getAuditLogSummary();

            setSummary(
                response.data?.data || {
                    total_activities: 0,
                    today_activities: 0,
                    ai_activities: 0,
                    procurement_actions: 0,
                }
            );
        } catch (error) {
            console.error("Failed to load audit summary:", error);
        } finally {
            setSummaryLoading(false);
        }
    };

    const fetchFilterOptions = async () => {
        try {
            const response = await getAuditLogFilters();

            setFilterOptions(
                response.data?.data || {
                    modules: [],
                    actions: [],
                    roles: [],
                }
            );
        } catch (error) {
            console.error("Failed to load audit filter options:", error);
        }
    };

    useEffect(() => {
        fetchAuditLogs();
        fetchSummary();
        fetchFilterOptions();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [debouncedSearch, moduleFilter, actionFilter, roleFilter, dateFrom, dateTo]);

    useEffect(() => {
        fetchAuditLogs();
    }, [currentPage, debouncedSearch, moduleFilter, actionFilter, roleFilter, dateFrom, dateTo]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
        }, 400);
        return () => clearTimeout(timer);
    }, [search]);

    /* Close the export menu when clicking outside of it, scrolling or resizing */
    useEffect(() => {
        if (!exportOpen) return undefined;

        const handleClickOutside = (event) => {
            const insideButton = exportMenuRef.current?.contains(event.target);
            const insideMenu = exportMenuListRef.current?.contains(event.target);

            if (!insideButton && !insideMenu) setExportOpen(false);
        };

        const close = () => setExportOpen(false);

        document.addEventListener("mousedown", handleClickOutside);
        window.addEventListener("resize", close);
        window.addEventListener("scroll", close, true);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            window.removeEventListener("resize", close);
            window.removeEventListener("scroll", close, true);
        };
    }, [exportOpen]);

    const toggleExportMenu = () => {
        if (!exportOpen && exportMenuRef.current) {
            const rect = exportMenuRef.current.getBoundingClientRect();

            setExportMenuPos({
                top: rect.bottom + 6,
                right: Math.max(window.innerWidth - rect.right, 8),
            });
        }

        setExportOpen((open) => !open);
    };

    /* ---------- Export (CSV / PDF) — exports every record matching the current filters ---------- */
    const fetchAllLogs = async () => {
        const baseParams = {};

        if (debouncedSearch) baseParams.search = debouncedSearch;
        if (moduleFilter !== "ALL") baseParams.module = moduleFilter;
        if (actionFilter !== "ALL") baseParams.action = actionFilter;
        if (roleFilter !== "ALL") baseParams.role = roleFilter;
        if (dateFrom) baseParams.date_from = dateFrom;
        if (dateTo) baseParams.date_to = dateTo;

        const all = [];
        let page = 1;
        let pages = 1;

        do {
            const response = await getAuditLogs({ ...baseParams, page, page_size: 200 });
            const data = response.data;

            all.push(...(data?.data || []));
            pages = data?.total_pages || 1;
            page += 1;
        } while (page <= pages && page <= 500);

        return all;
    };

    const handleExport = async (format) => {
        setExportOpen(false);

        if (totalCount === 0) return;

        try {
            setExporting(true);
            setError("");

            const items = await fetchAllLogs();

            if (items.length === 0) {
                setError("There are no audit logs to export.");
                return;
            }

            const statusCell = (action) => {
                const colors = getActionStyle(action);

                return {
                    text: formatAction(action),
                    bg: colors.backgroundColor || "#EAEAEA",
                    color: colors.color || "#555555",
                };
            };

            const roleOf = (log) => (log.role ? formatModule(log.role) : "-");

            if (format === "excel") {
                const rows = items.map((log) => [
                    log.created_at,
                    log.user || "System",
                    roleOf(log),
                    formatModule(log.module),
                    statusCell(log.action),
                    log.description || "-",
                    log.record_id || "-",
                ]);

                downloadBlob(
                    buildXlsxBlob({ sheetName: "Audit Logs", columns: xlsxColumns, rows }),
                    `audit-logs-${Date.now()}.xlsx`
                );
            } else if (format === "csv") {
                const rows = items.map((log) => [
                    formatDateTime(log.created_at),
                    log.user || "System",
                    roleOf(log),
                    formatModule(log.module),
                    formatAction(log.action),
                    log.description || "",
                    log.record_id || "",
                ]);

                downloadBlob(
                    buildCsvBlob(xlsxColumns.map((col) => col.header), rows),
                    `audit-logs-${Date.now()}.csv`
                );
            } else {
                const rows = items.map((log) => [
                    formatDateTime(log.created_at),
                    log.user || "System",
                    roleOf(log),
                    formatModule(log.module),
                    statusCell(log.action),
                    log.description || "-",
                ]);

                const usesTenantBranding = ["TENANT_ADMIN", "PROCUREMENT_HEAD", "PROCUREMENT_STAFF", "BAC_MEMBER", "DEPARTMENT_HEAD"].includes(user?.role);
                printReport({
                    title: "Audit Logs",
                    columns: exportColumns,
                    rows,
                    brandColor: usesTenantBranding
                        ? getComputedStyle(document.documentElement).getPropertyValue("--brand-primary").trim() || EXPORT_CRIMSON
                        : EXPORT_CRIMSON,
                    brandForeground: usesTenantBranding
                        ? getComputedStyle(document.documentElement).getPropertyValue("--brand-primary-foreground").trim() || "#fff"
                        : "#fff",
                });
            }
        } catch (err) {
            console.error("Failed to export audit logs:", err);
            setError("Unable to export the audit logs. Please try again.");
        } finally {
            setExporting(false);
        }
    };

    const firstResult = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const lastResult = Math.min(currentPage * pageSize, totalCount);

    const clearAllFilters = () => {
        setSearch("");
        setDebouncedSearch("");
        setModuleFilter("ALL");
        setActionFilter("ALL");
        setRoleFilter("ALL");
        setDateFrom("");
        setDateTo("");
        setCurrentPage(1);
    };

    /* Pill colors — RFQ palette for the shared meanings, same soft tone for the rest */
    const getActionStyle = (action) => {
        const normalized = action?.toUpperCase();

        // Green — approvals
        if (normalized?.includes("APPROVED") || normalized === "AWARDED") {
            return { backgroundColor: "#E6F4EA", color: "#1E7E34" };
        }

        // Teal — accepted / completed
        if (normalized === "ACCEPTED" || normalized === "COMPLETED" || normalized === "DELIVERED") {
            return { backgroundColor: "#D9F2EE", color: "#0D7A70" };
        }

        // Red — rejections / negative outcomes
        if (
            normalized?.includes("REJECTED") ||
            normalized === "NOT_AWARDED" ||
            normalized === "DELETED" ||
            normalized === "CANCELLED"
        ) {
            return { backgroundColor: "#FCE6E6", color: "#C0392B" };
        }

        // Yellow — submissions / pending states
        if (normalized?.includes("SUBMITTED") || normalized === "PUBLISHED" || normalized === "PENDING") {
            return { backgroundColor: "#FFF3CD", color: "#8A6D00" };
        }

        // Light blue — creation-type actions
        if (
            normalized === "ISSUED" ||
            normalized === "GENERATED" ||
            normalized === "CREATED" ||
            normalized === "ADDED"
        ) {
            return { backgroundColor: "#E0F3F8", color: "#1E6F86" };
        }

        // Light purple — review / modification actions
        if (
            normalized === "RECOMMENDED" ||
            normalized === "UPDATED" ||
            normalized === "MODIFIED" ||
            normalized === "REVIEWED"
        ) {
            return { backgroundColor: "#EDE9FE", color: "#6D3FC4" };
        }

        // Cyan — closed / archived
        if (normalized === "CLOSED" || normalized === "ARCHIVED" || normalized === "FINALIZED") {
            return { backgroundColor: "#D7F1F7", color: "#0E6F86" };
        }

        // Orange — returned / revised / resubmitted
        if (normalized === "RETURNED" || normalized === "REVISED" || normalized === "RESUBMITTED") {
            return { backgroundColor: "#FDE9D7", color: "#9A4B0E" };
        }

        // Pink — flagged / escalated
        if (normalized === "FLAGGED" || normalized === "ESCALATED") {
            return { backgroundColor: "#FCE7F3", color: "#B0245F" };
        }

        return {};
    };

    const ActionPill = ({ action }) => (
        <span
            className="badge rounded-pill px-3 py-2"
            style={{ ...styles.actionBadge, ...getActionStyle(action) }}
        >
            {formatAction(action)}
        </span>
    );

    const content = (
        <div className="container-fluid p-0" style={{ fontFamily }}>
            <PageHeader
                title="Audit Logs"
                subtitle="Track important activities and changes across the procurement system."
            />

            {/* KPI cards */}
            <div style={styles.cardGrid} className="audit-kpi-grid">
                <StatCard
                    icon={<IconActivity />}
                    label="TOTAL ACTIVITIES"
                    value={summary.total_activities}
                    subtext="Recorded activities"
                />
                <StatCard
                    icon={<IconClock />}
                    label="TODAY'S ACTIVITIES"
                    value={summary.today_activities}
                    subtext="Recorded today"
                />
                <StatCard
                    icon={<IconAI />}
                    label="AI ACTIVITIES"
                    value={summary.ai_activities}
                    subtext="AI and compliance"
                />
                <StatCard
                    icon={<IconDocument />}
                    label="PROCUREMENT ACTIONS"
                    value={summary.procurement_actions}
                    subtext="Procurement-related"
                />
            </div>

            {/* Search / filter bar */}
            <div style={styles.searchBar}>

                <div style={styles.searchInputWrap}>
                    <span style={styles.searchIcon}>
                        <IconSearch />
                    </span>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search user, action, description..."
                        style={styles.searchInput}
                    />
                </div>

                <select value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)} style={styles.select}>
                    <option value="ALL">All Modules</option>
                    {filterOptions.modules.map((module) => (
                        <option key={module} value={module}>{formatModule(module)}</option>
                    ))}
                </select>

                <select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)} style={styles.select}>
                    <option value="ALL">All Actions</option>
                    {filterOptions.actions.map((action) => (
                        <option key={action} value={action}>{formatAction(action)}</option>
                    ))}
                </select>

                <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} style={styles.select}>
                    <option value="ALL">All Roles</option>
                    {filterOptions.roles.map((role) => (
                        <option key={role} value={role}>{formatModule(role)}</option>
                    ))}
                </select>

                <div style={styles.dateFieldWrap}>
                    <span style={styles.dateLabel}>From</span>
                    <input
                        type="date"
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                        style={styles.dateInput}
                    />
                </div>

                <div style={styles.dateFieldWrap}>
                    <span style={styles.dateLabel}>To</span>
                    <input
                        type="date"
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                        style={styles.dateInput}
                    />
                </div>

                <div ref={exportMenuRef} style={styles.exportWrap}>
                    <button
                        type="button"
                        style={{
                            ...styles.exportBtn,
                            opacity: totalCount === 0 || exporting ? 0.6 : 1,
                            cursor: totalCount === 0 || exporting ? "not-allowed" : "pointer",
                        }}
                        onClick={toggleExportMenu}
                        disabled={totalCount === 0 || exporting}
                    >
                        <IconExport />
                        {exporting ? "Exporting..." : "Export List"}
                        <IconChevron />
                    </button>

                    {exportOpen && (
                        <div
                            ref={exportMenuListRef}
                            style={{ ...styles.exportMenu, top: exportMenuPos.top, right: exportMenuPos.right }}
                        >
                            <button
                                type="button"
                                className="audit-export-item"
                                style={styles.exportMenuItem}
                                onClick={() => handleExport("excel")}
                            >
                                Export as Excel (.xlsx)
                            </button>
                            <button
                                type="button"
                                className="audit-export-item"
                                style={styles.exportMenuItem}
                                onClick={() => handleExport("pdf")}
                            >
                                Export as PDF (.pdf)
                            </button>
                            <button
                                type="button"
                                className="audit-export-item"
                                style={styles.exportMenuItem}
                                onClick={() => handleExport("csv")}
                            >
                                Export as CSV (.csv)
                            </button>
                        </div>
                    )}
                </div>

            </div>

            {error && (
                <div
                    className="alert"
                    role="alert"
                    style={{
                        backgroundColor: "#FCE6E6",
                        border: "1px solid #F1C8C8",
                        color: "#A42B2B",
                        fontFamily,
                    }}
                >
                    {error}
                    <button
                        type="button"
                        className="btn btn-sm ms-2"
                        onClick={() => {
                            fetchAuditLogs();
                            fetchSummary();
                            fetchFilterOptions();
                        }}
                        style={{ border: "1px solid currentColor", color: "#A42B2B" }}
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Table */}
            <div className="border rounded">

                <div
                    className="d-flex align-items-center px-3 py-3"
                    style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold" style={{ color: CRIMSON }}>System Activity</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={styles.tableHeader}>

                                <Th className="ps-3">Date &amp; Time</Th>
                                <Th>User</Th>
                                <Th>Role</Th>
                                <Th>Module</Th>
                                <Th>Action</Th>
                                <Th className="pe-3">Description</Th>

                            </tr>

                        </thead>

                        <tbody>

                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-5">
                                        <div className="spinner-border" style={{ color: CRIMSON }} />
                                    </td>
                                </tr>
                            ) : logs.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-5 text-muted">
                                        <div className="fw-bold" style={{ color: "#3A3A3A" }}>
                                            No audit activity found
                                        </div>
                                        <div className="small mb-3">
                                            No records match the current search and filters.
                                        </div>
                                        <button
                                            type="button"
                                            className="btn btn-sm"
                                            onClick={clearAllFilters}
                                            style={{
                                                backgroundColor: CRIMSON,
                                                color: SHARED_FOREGROUND,
                                                borderRadius: "6px",
                                                padding: "0.35rem 1.0rem",
                                                fontSize: "0.8rem",
                                                fontWeight: 600,
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            CLEAR FILTERS
                                        </button>
                                    </td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <tr
                                        key={log.id}
                                        onClick={() => setSelectedLog(log)}
                                        style={{ cursor: "pointer" }}
                                        title="View audit log details"
                                    >

                                        <td className="ps-3 text-nowrap fw-bold">
                                            {formatDateTime(log.created_at)}
                                        </td>

                                        <td>{log.user || "System"}</td>

                                        <td>{log.role ? formatModule(log.role) : "-"}</td>

                                        <td>{formatModule(log.module)}</td>

                                        <td>
                                            <ActionPill action={log.action} />
                                        </td>

                                        <td className="pe-3" style={{ maxWidth: "420px" }}>
                                            {log.description || "—"}
                                        </td>

                                    </tr>
                                ))
                            )}

                        </tbody>

                    </table>

                </div>

            </div>

            {/* Footer / pagination */}
            <div className="d-flex justify-content-between align-items-center mt-3">
                <span className="small text-muted">
                    {totalCount === 0
                        ? "No activities"
                        : `Showing ${firstResult}-${lastResult} of ${totalCount} activities`}
                </span>

                <nav>
                    <ul className="pagination pagination-sm mb-0">
                        <li className={`page-item ${currentPage <= 1 ? "disabled" : ""}`}>
                            <button
                                className="page-link"
                                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                            >
                                ‹
                            </button>
                        </li>

                        <li className="page-item active">
                            <button
                                className="page-link"
                                style={{ backgroundColor: CRIMSON, borderColor: CRIMSON }}
                            >
                                {currentPage}
                            </button>
                        </li>

                        <li className={`page-item ${currentPage >= totalPages ? "disabled" : ""}`}>
                            <button
                                className="page-link"
                                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                            >
                                ›
                            </button>
                        </li>
                    </ul>
                </nav>
            </div>

            {/* Details modal */}
            {selectedLog && (
                <div
                    className="modal fade show d-block"
                    tabIndex="-1"
                    role="dialog"
                    style={{ backgroundColor: "rgba(0, 0, 0, 0.45)", fontFamily }}
                    onClick={() => setSelectedLog(null)}
                >
                    <div className="modal-dialog modal-dialog-centered modal-lg" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-content border-0 shadow">

                            <div className="modal-header">
                                <div>
                                    <h5 className="modal-title fw-bold mb-1" style={{ color: CRIMSON }}>
                                        Audit Log Details
                                    </h5>
                                    <small className="text-muted">System activity record</small>
                                </div>
                                <button type="button" className="btn-close" onClick={() => setSelectedLog(null)} />
                            </div>

                            <div className="modal-body">
                                <div className="row g-4">

                                    <InfoField label="User">
                                        {selectedLog.user || "System"}
                                    </InfoField>

                                    <InfoField label="Role">
                                        {selectedLog.role ? formatModule(selectedLog.role) : "-"}
                                    </InfoField>

                                    <InfoField label="Module">
                                        {formatModule(selectedLog.module)}
                                    </InfoField>

                                    <InfoField label="Action">
                                        <ActionPill action={selectedLog.action} />
                                    </InfoField>

                                    <InfoField label="Date & Time" cols="col-12">
                                        {formatDateTime(selectedLog.created_at)}
                                    </InfoField>

                                    <InfoField label="Record ID" cols="col-12" plain>
                                        <div
                                            className="p-2 rounded"
                                            style={{
                                                backgroundColor: "#F7F7F7",
                                                fontFamily: "monospace",
                                                fontSize: "0.8rem",
                                                wordBreak: "break-all",
                                            }}
                                        >
                                            {selectedLog.record_id || "—"}
                                        </div>
                                    </InfoField>

                                    <InfoField label="Description" cols="col-12" plain>
                                        <div
                                            className="p-3 rounded"
                                            style={{ backgroundColor: "#FAFAFA", border: "1px solid #EEEEEE", lineHeight: 1.6 }}
                                        >
                                            {selectedLog.description || "No description provided."}
                                        </div>
                                    </InfoField>

                                </div>
                            </div>

                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-sm"
                                    onClick={() => setSelectedLog(null)}
                                    style={{
                                        backgroundColor: CRIMSON,
                                        color: SHARED_FOREGROUND,
                                        borderRadius: "6px",
                                        padding: "0.35rem 1.0rem",
                                        fontSize: "0.8rem",
                                        fontWeight: 600,
                                    }}
                                >
                                    CLOSE
                                </button>
                            </div>

                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .audit-export-item:hover {
                    background-color: #F7F2F2 !important;
                }

                @media (max-width: 1100px) {
                    .audit-kpi-grid {
                        grid-template-columns: repeat(2, 1fr) !important;
                    }
                }

                @media (max-width: 600px) {
                    .audit-kpi-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </div>
    );

    const renderWithLayout = (content) => {
        switch (user?.role) {
            case "TENANT_ADMIN":
                return (
                    <TenantAdminLayout>
                        <div
                            style={{
                                display: "contents",
                                "--shared-page-primary": "var(--brand-primary)",
                                "--shared-page-foreground": "var(--brand-primary-foreground)",
                            }}
                        >
                            {content}
                        </div>
                    </TenantAdminLayout>
                );
            case "PROCUREMENT_HEAD":
                return (
                    <ProcurementHeadLayout>
                        <div
                            style={{
                                display: "contents",
                                "--shared-page-primary": "var(--brand-primary)",
                                "--shared-page-foreground": "var(--brand-primary-foreground)",
                            }}
                        >
                            {content}
                        </div>
                    </ProcurementHeadLayout>
                );
            case "PROCUREMENT_STAFF":
                return (
                    <ProcurementStaffLayout>
                        <div style={{ display: "contents", "--shared-page-primary": "var(--brand-primary)", "--shared-page-foreground": "var(--brand-primary-foreground)" }}>
                            {content}
                        </div>
                    </ProcurementStaffLayout>
                );
            case "DEPARTMENT_HEAD":
                return (
                    <DepartmentLayout>
                        <div style={{ display: "contents", "--shared-page-primary": "var(--brand-primary)", "--shared-page-foreground": "var(--brand-primary-foreground)" }}>
                            {content}
                        </div>
                    </DepartmentLayout>
                );
            case "BAC_MEMBER":
                return (
                    <BACLayout>
                        <div style={{ display: "contents", "--shared-page-primary": "var(--brand-primary)", "--shared-page-foreground": "var(--brand-primary-foreground)" }}>
                            {content}
                        </div>
                    </BACLayout>
                );
            default:
                return <div className="p-5">Unknown role: {user?.role || "NO ROLE"}</div>;
        }
    };

    return renderWithLayout(content);
};

export default AuditLogs;
