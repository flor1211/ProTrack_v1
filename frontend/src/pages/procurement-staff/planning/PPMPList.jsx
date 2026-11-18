import CompactPageNumbers from '../../../components/CompactPageNumbers.jsx';
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import ProcurementLayout from "../../../layouts/ProcurementStaffLayout";
import PageHeader from "../../../components/procurement/ProcurementPageHeader";

import { attachPPMPs, getAllPPMP, getAPPs } from "../../../services/planningService";
import { useAlert } from "../../../contexts/useAlert";
import { getProcurementClassificationListState } from "../../../utils/procurementClassification";

/* ---------- Design tokens ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const GREEN = "#1E7E34";
/* Explicit font stack - matches Bootstrap's default so table, inputs,
   selects, and buttons all render the SAME typeface as the other pages. */
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

/* ---------- Status palette (same colors as the BAC pages) ---------- */
const statusColors = {
    DRAFT: { bg: "#EAEAEA", color: "#555555" },
    SUBMITTED: { bg: "#E0F3F8", color: "#1E6F86" },
    UNDER_REVIEW: { bg: "#FFF3CD", color: "#8A6D00" },
    APPROVED: { bg: "#E6F4EA", color: "#1E7E34" },
    REJECTED: { bg: "#FCE6E6", color: "#C0392B" },
};

const getStatusColors = (status) =>
    statusColors[status] || { bg: "#EAEAEA", color: "#555555" };

const statusLabel = (status) => String(status || "-").replaceAll("_", " ");

const statusOptions = ["ALL", "DRAFT", "SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"];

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
        backgroundColor: "#ffffff",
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
        fontSize: "24px",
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
        flexWrap: "wrap",
    },
    searchInputWrap: {
        position: "relative",
        flex: "1 1 260px",
        maxWidth: "340px",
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
        minWidth: "180px",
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
        gap: "8px",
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
        borderRadius: "10px",
        border: "1px solid #E8E6E1",
        padding: "0 12px",
        fontSize: "14px",
        color: "#3A3A3A",
        outline: "none",
        backgroundColor: "#FFFFFF",
        fontFamily,
    },
    exportWrap: {
        marginLeft: "auto",
        position: "relative",
    },
    exportBtn: {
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
    exportMenu: {
        position: "absolute",
        right: 0,
        top: "calc(100% + 6px)",
        minWidth: "210px",
        backgroundColor: "#FFFFFF",
        border: `1px solid ${BORDER}`,
        borderRadius: "10px",
        boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
        padding: "6px",
        zIndex: 20,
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
};

/* ---------- Icons (inline SVG, same style as the other pages) ---------- */
const IconList = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M14 3v5h5" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M9 13h6M9 17h6" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

const IconPeso = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M9 8h4.5a2.5 2.5 0 0 1 0 5H9m0 0V7m0 4v6m-1.5-8H14M7.5 12H14" stroke="var(--brand-primary)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
);

const IconClock = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M12 7v5l3.5 2" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconCheckCircle = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M8 12.5l2.5 2.5L16 9.5" stroke="var(--brand-primary)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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

const IconDownload = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3v12m0 0l-4-4m4 4l4-4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconChevron = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 9l6 6 6-6" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

/* ---------- Formatting helpers (letter month, same as other pages) ---------- */
const formatDate = (date) => {
    if (!date) return "-";

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "-";

    return parsed.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

/* =====================================================================
   Export helpers (no external libraries needed)
   - Excel: builds a real, styled .xlsx file (an .xlsx is a ZIP of XML)
   - PDF:   opens a styled print report -> choose "Save as PDF"
   ===================================================================== */
const escapeXml = (value) =>
    String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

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

/* Date -> Excel serial. Date-only strings (YYYY-MM-DD) are read as-is so the day never shifts. */
const toExcelSerial = (value) => {
    if (typeof value === "string") {
        const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (match) {
            return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) / 86400000 + 25569;
        }
    }

    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return null;

    return Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000) + 25569;
};

/*
   columns: [{ header, width, kind, display? }]
     kind: "bold" | "text" | "center" | "integer" | "date" | "status"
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

    const BASE_XFS = 5; /* 0 default, 1 header, 2 text, 3 bold, 4 center, 5 date */
    const statusXf = (cell) => BASE_XFS + 1 + statusKeys.indexOf(`${cell.bg}|${cell.color}`);

    const statusFonts = statusKeys
        .map((key) => `<font><b/><sz val="11"/><color rgb="${argb(key.split("|")[1])}"/><name val="Calibri"/></font>`)
        .join("");
    const statusFills = statusKeys
        .map((key) => `<fill><patternFill patternType="solid"><fgColor rgb="${argb(key.split("|")[0])}"/><bgColor indexed="64"/></patternFill></fill>`)
        .join("");
    const statusXfs = statusKeys
        .map((_, i) => `<xf numFmtId="0" fontId="${3 + i}" fillId="${3 + i}" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>`)
        .join("");

    const stylesXml = `${XML_HEAD}
<styleSheet xmlns="${SHEET_NS}">
<numFmts count="1"><numFmt numFmtId="164" formatCode="m/d/yyyy"/></numFmts>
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
<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
${statusXfs}
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

    const textCell = (ref, style, value) =>
        `<c r="${ref}" s="${style}" t="inlineStr"><is><t>${escapeXml(value)}</t></is></c>`;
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
                        case "bold":
                            return textCell(ref, 3, value ?? "-");
                        case "center":
                            return textCell(ref, 4, value ?? "-");
                        case "integer":
                            return typeof value === "number"
                                ? numberCell(ref, 4, value)
                                : textCell(ref, 4, value ?? "-");
                        case "date": {
                            const serial = value ? toExcelSerial(value) : null;
                            return serial === null
                                ? textCell(ref, 5, "-")
                                : numberCell(ref, 5, serial);
                        }
                        case "status":
                            return textCell(ref, statusXf(value), value.text);
                        default:
                            return textCell(ref, 2, value ?? "-");
                    }
                })
                .join("");

            return `<row r="${r}" ht="20" customHeight="1">${cells}</row>`;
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
<sheets><sheet name="${escapeXml(sheetName)}" sheetId="1" r:id="rId1"/></sheets>
<definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">'${escapeXml(sheetName)}'!$A$1:$${lastCol}$${lastRow}</definedName></definedNames>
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

/* Opens the browser print dialog with a styled report (choose "Save as PDF") */
const printReport = ({ title, columns, rows }) => {
    const exportBrandPrimary = getComputedStyle(document.documentElement).getPropertyValue("--brand-primary").trim() || "#8B0000";
    const exportBrandForeground = getComputedStyle(document.documentElement).getPropertyValue("--brand-primary-foreground").trim() || "#FFFFFF";
    const generated = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });

    const cellClass = (kind) =>
        kind === "bold" ? "bold" : ["center", "integer", "date", "status"].includes(kind) ? "center" : "";

    const bodyHtml = rows
        .map(
            (row) =>
                `<tr>${columns
                    .map((col, i) => {
                        const value = row[i];

                        if (col.kind === "status") {
                            return `<td class="center"><span class="badge" style="background:${value.bg};color:${value.color}">${escapeXml(value.text)}</span></td>`;
                        }

                        const text = col.display ? col.display(value) : (value ?? "-");
                        return `<td class="${cellClass(col.kind)}">${escapeXml(text)}</td>`;
                    })
                    .join("")}</tr>`
        )
        .join("");

    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeXml(title)}</title>
<style>
    @page { size: A4 landscape; margin: 14mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { margin: 0; font-family: ${fontFamily}; color: ${INK}; }
    h1 { margin: 0 0 4px; font-size: 20px; color: ${exportBrandPrimary}; }
    .meta { margin: 0 0 14px; font-size: 12px; color: ${MUTED}; }
    table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
    thead { display: table-header-group; }
    th { background: ${exportBrandPrimary}; color: ${exportBrandForeground}; text-transform: uppercase; font-size: 10.5px;
         letter-spacing: 0.03em; padding: 9px 8px; border: 1px solid ${exportBrandPrimary}; text-align: center; }
    td { padding: 7px 8px; border: 1px solid ${BORDER}; vertical-align: middle; }
    tr { page-break-inside: avoid; }
    tbody tr:nth-child(even) td { background: #FAF8F6; }
    td.bold { font-weight: 700; white-space: nowrap; }
    td.center { text-align: center; }
    .badge { display: inline-block; padding: 4px 11px; border-radius: 999px; font-size: 10px; font-weight: 700; white-space: nowrap; }
</style>
</head>
<body>
    <h1>${escapeXml(title)}</h1>
    <p class="meta">Generated ${escapeXml(generated)} &nbsp;|&nbsp; ${rows.length} record${rows.length === 1 ? "" : "s"}</p>
    <table>
        <thead><tr>${columns.map((col) => `<th>${escapeXml(col.header)}</th>`).join("")}</tr></thead>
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

/* Columns used by both the Excel and PDF exports */
const exportColumns = [
    { header: "PPMP No.", width: 22, kind: "bold" },
    { header: "Department", width: 42, kind: "text" },
    { header: "FY", width: 10, kind: "center" },
    { header: "Type", width: 16, kind: "center" },
    { header: "Source of Funds", width: 28, kind: "text" },
    { header: "Budget", width: 22, kind: "center" },
    { header: "Created", width: 20, kind: "date", display: formatDate },
    { header: "Status", width: 22, kind: "status" },
];

/* ---------- Shared components ---------- */
const StatCard = ({ icon, label, value, subtext, valueColor = INK }) => (
    <div style={styles.statCard}>
        <div style={styles.statHeader}>
            {icon}
            <p style={styles.statLabel}>{label}</p>
        </div>
        <div style={styles.statValueRow}>
            <p style={{ ...styles.statValue, color: valueColor }}>{value}</p>
            <p style={styles.statSubtext}>{subtext}</p>
        </div>
    </div>
);

const StatusBadge = ({ status }) => {
    const colors = getStatusColors(status);

    return (
        <span
            className="badge rounded-pill px-3 py-2"
            style={{
                backgroundColor: colors.bg,
                color: colors.color,
                fontWeight: 600,
                fontSize: "0.75rem",
                whiteSpace: "nowrap",
            }}
        >
            {statusLabel(status)}
        </span>
    );
};

const Th = ({ children, className = "", style = {} }) => (
    <th
        className={`text-uppercase small fw-semibold py-3 ${className}`}
        style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", ...style }}
    >
        {children}
    </th>
);

/* ---------- Helpers ---------- */
const getFiscalYear = (ppmp) => ppmp.fiscal_year ?? ppmp.fiscal_year_value ?? "-";

const getDepartmentName = (ppmp) => ppmp.department_name || ppmp.department?.name || "-";

const getPPMPType = (ppmp) => {
    if (!ppmp.ppmp_type) return "-";

    return ppmp.ppmp_type === "SUPPLEMENTAL" ? "Supplemental" : "Regular";
};

const PPMPManagementList = () => {
    const navigate = useNavigate();
    const { showAlert } = useAlert();

    const [ppmps, setPPMPs] = useState([]);
    const [apps, setAPPs] = useState([]);
    const [appsLoaded, setAppsLoaded] = useState(false);
    const [appsError, setAppsError] = useState("");
    const [attachingPPMPId, setAttachingPPMPId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const [exportOpen, setExportOpen] = useState(false);
    const [exporting, setExporting] = useState(false);
    const exportMenuRef = useRef(null);
    const pageControllerRef = useRef(null);
    const listRequestInFlightRef = useRef(false);
    const listRequestSequenceRef = useRef(0);
    const appsRequestInFlightRef = useRef(false);

    const pageSize = 10;

    /* Close the export menu when clicking outside of it */
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
                setExportOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchPPMPs = async ({ silent = false, signal = pageControllerRef.current?.signal } = {}) => {
        if (listRequestInFlightRef.current) return;
        listRequestInFlightRef.current = true;
        const requestSequence = ++listRequestSequenceRef.current;
        try {
            if (!silent) setLoading(true);
            setErrorMessage("");

            const response = await getAllPPMP({ signal });
            if (!signal?.aborted && requestSequence === listRequestSequenceRef.current) {
                setPPMPs(response?.data?.data || []);
            }
        } catch (error) {
            if (!signal?.aborted) console.error("Failed to load PPMPs:", error);
            if (!signal?.aborted && !silent && requestSequence === listRequestSequenceRef.current) {
                setPPMPs([]);
                setErrorMessage(
                    error?.response?.data?.message ||
                    "Unable to load PPMPs. Please try again."
                );
            }
        } finally {
            listRequestInFlightRef.current = false;
            if (!signal?.aborted && !silent) setLoading(false);
        }
    };

    const fetchAPPs = async (signal = pageControllerRef.current?.signal) => {
        if (appsRequestInFlightRef.current) return;
        appsRequestInFlightRef.current = true;
        try {
            setAppsError("");
            const response = await getAPPs({ signal });
            if (!signal?.aborted) setAPPs(response?.data?.data || []);
        } catch (error) {
            if (!signal?.aborted) {
                console.error("Failed to load APPs for PPMP attachment:", error);
                setAPPs([]);
                setAppsError("Unable to load eligible APPs.");
            }
        } finally {
            appsRequestInFlightRef.current = false;
            if (!signal?.aborted) setAppsLoaded(true);
        }
    };

    useEffect(() => {
        const controller = new AbortController();
        pageControllerRef.current = controller;
        let pollInFlight = false;

        const refreshLists = async (initial = false) => {
            if (pollInFlight || document.visibilityState !== "visible") return;
            pollInFlight = true;
            try {
                await Promise.all([
                    fetchPPMPs({ silent: !initial, signal: controller.signal }),
                    fetchAPPs(controller.signal),
                ]);
            } finally {
                pollInFlight = false;
            }
        };

        refreshLists(true);
        const intervalId = window.setInterval(() => refreshLists(), 15000);
        const handleFocus = () => refreshLists();
        window.addEventListener("focus", handleFocus);
        return () => {
            window.clearInterval(intervalId);
            window.removeEventListener("focus", handleFocus);
            controller.abort();
            pageControllerRef.current = null;
        };
    }, []);

    const handleAttachPPMP = async (ppmp, app) => {
        if (attachingPPMPId) return;
        try {
            setAttachingPPMPId(ppmp.id);
            const response = await attachPPMPs(app.id, [ppmp.id]);
            showAlert({
                type: "success",
                message: `${ppmp.ppmp_number || "PPMP"} attached to the FY ${app.fiscal_year} APP.`,
            });
            await Promise.all([fetchPPMPs({ silent: true }), fetchAPPs()]);
            return response;
        } catch (error) {
            showAlert({
                type: "error",
                message: error?.response?.data?.message || "Unable to attach PPMP to the APP.",
            });
        } finally {
            setAttachingPPMPId(null);
        }
    };

    /* ---------- Filtering ---------- */
    const filteredPPMPs = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return ppmps.filter((ppmp) => {
            const searchableText = [
                ppmp.ppmp_number,
                ppmp.department_name || ppmp.department?.name,
                ppmp.fiscal_year ?? ppmp.fiscal_year_value,
                ppmp.ppmp_type,
                ppmp.source_of_funds,
                ppmp.status,
                statusLabel(ppmp.status),
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                keyword.length === 0 || searchableText.includes(keyword);

            const matchesStatus =
                statusFilter === "ALL" || ppmp.status === statusFilter;

            const createdAt = ppmp.created_at ? new Date(ppmp.created_at) : null;

            const from = dateFrom ? new Date(`${dateFrom}T00:00:00`) : null;
            const to = dateTo ? new Date(`${dateTo}T23:59:59`) : null;

            const matchesFrom = !from || (createdAt && createdAt >= from);
            const matchesTo = !to || (createdAt && createdAt <= to);

            return matchesSearch && matchesStatus && matchesFrom && matchesTo;
        });
    }, [ppmps, search, statusFilter, dateFrom, dateTo]);

    /* ---------- KPI ---------- */
    const kpis = useMemo(() => {
        const totalBudget = filteredPPMPs.reduce(
            (sum, ppmp) => sum + Number(ppmp.total_budget || 0),
            0
        );

        const pendingPPMPs = filteredPPMPs.filter(
            (ppmp) => ppmp.status === "SUBMITTED" || ppmp.status === "UNDER_REVIEW"
        ).length;

        const approvedPPMPs = filteredPPMPs.filter(
            (ppmp) => ppmp.status === "APPROVED"
        ).length;

        return {
            total: filteredPPMPs.length,
            totalBudget,
            pendingPPMPs,
            approvedPPMPs,
        };
    }, [filteredPPMPs]);

    /* ---------- Pagination ---------- */
    const pageCount = Math.max(1, Math.ceil(filteredPPMPs.length / pageSize));

    const safePage = Math.min(currentPage, pageCount);

    const visiblePPMPs = filteredPPMPs.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    /* ---------- Export (Excel / PDF) - exports the currently filtered list ---------- */
    const buildExportRows = () =>
        filteredPPMPs.map((ppmp) => {
            const colors = getStatusColors(ppmp.status);

            return [
                ppmp.ppmp_number || "-",
                getDepartmentName(ppmp),
                String(getFiscalYear(ppmp)),
                getPPMPType(ppmp),
                ppmp.source_of_funds || "-",
                formatCurrency(ppmp.total_budget),
                ppmp.created_at || null,
                {
                    text: statusLabel(ppmp.status).toUpperCase(),
                    bg: colors.bg,
                    color: colors.color,
                },
            ];
        });

    const handleExport = async (format) => {
        setExportOpen(false);

        if (filteredPPMPs.length === 0) return;

        try {
            setExporting(true);

            const rows = buildExportRows();

            if (format === "excel") {
                downloadBlob(
                    buildXlsxBlob({ sheetName: "PPMP Management", columns: exportColumns, rows }),
                    `ppmp-management-${Date.now()}.xlsx`
                );
            } else {
                printReport({ title: "PPMP Management", columns: exportColumns, rows });
            }
        } catch (error) {
            console.error(error);
            setErrorMessage("Unable to export the list. Please try again.");
        } finally {
            setExporting(false);
        }
    };

    return (
        <ProcurementLayout>

            <PageHeader
                title="PPMP Management"
                subtitle="View and review Project Procurement Management Plans."
            />

            {/* KPI cards */}
            <div style={styles.cardGrid} className="ppmp-kpi-grid">
                <StatCard
                    icon={<IconList />}
                    label="TOTAL PPMPS"
                    value={kpis.total}
                    subtext="Available procurement plans"
                />
                <StatCard
                    icon={<IconPeso />}
                    label="TOTAL BUDGET"
                    value={formatCurrency(kpis.totalBudget)}
                    subtext="Combined planned amount"
                />
                <StatCard
                    icon={<IconClock />}
                    label="REVIEW QUEUE"
                    value={kpis.pendingPPMPs}
                    subtext="Requiring attention"
                />
                <StatCard
                    icon={<IconCheckCircle />}
                    label="APPROVED PPMPS"
                    value={kpis.approvedPPMPs}
                    valueColor={GREEN}
                    subtext="Completed records"
                />
            </div>

            {/* Search / filters bar */}
            <div style={styles.searchBar}>

                <div style={styles.searchInputWrap}>
                    <span style={styles.searchIcon}>
                        <IconSearch />
                    </span>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setCurrentPage(1);
                        }}
                        placeholder="Search PPMP number, department, FY..."
                        style={styles.searchInput}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value);
                        setCurrentPage(1);
                    }}
                    style={styles.select}
                >
                    {statusOptions.map((opt) => (
                        <option key={opt} value={opt}>
                            {opt === "ALL" ? "All Status" : statusLabel(opt).charAt(0) + statusLabel(opt).slice(1).toLowerCase()}
                        </option>
                    ))}
                </select>

                <div style={styles.dateFieldWrap}>
                    <span style={styles.dateLabel}>From</span>
                    <input
                        type="date"
                        value={dateFrom}
                        onChange={(e) => {
                            setDateFrom(e.target.value);
                            setCurrentPage(1);
                        }}
                        style={styles.dateInput}
                    />
                </div>

                <div style={styles.dateFieldWrap}>
                    <span style={styles.dateLabel}>To</span>
                    <input
                        type="date"
                        value={dateTo}
                        onChange={(e) => {
                            setDateTo(e.target.value);
                            setCurrentPage(1);
                        }}
                        style={styles.dateInput}
                    />
                </div>

                <div ref={exportMenuRef} style={styles.exportWrap}>
                    <button
                        type="button"
                        style={{
                            ...styles.exportBtn,
                            opacity: filteredPPMPs.length === 0 || exporting ? 0.6 : 1,
                            cursor: filteredPPMPs.length === 0 || exporting ? "not-allowed" : "pointer",
                        }}
                        onClick={() => setExportOpen((open) => !open)}
                        disabled={filteredPPMPs.length === 0 || exporting}
                    >
                        <IconDownload />
                        {exporting ? "Exporting..." : "Export List"}
                        <IconChevron />
                    </button>

                    {exportOpen && (
                        <div style={styles.exportMenu}>
                            <button
                                type="button"
                                className="ppmp-export-item"
                                style={styles.exportMenuItem}
                                onClick={() => handleExport("excel")}
                            >
                                Export as Excel (.xlsx)
                            </button>
                            <button
                                type="button"
                                className="ppmp-export-item"
                                style={styles.exportMenuItem}
                                onClick={() => handleExport("pdf")}
                            >
                                Export as PDF (.pdf)
                            </button>
                        </div>
                    )}
                </div>

            </div>

            {errorMessage && (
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
                    {errorMessage}
                    <button
                        type="button"
                        className="btn btn-sm ms-2"
                        onClick={fetchPPMPs}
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
                    <span className="fw-bold" style={{ color: CRIMSON }}>All PPMPs</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>

                                <Th className="ps-3">PPMP No.</Th>
                                <Th>Procurement Classification</Th>
                                <Th>Department</Th>
                                <Th className="text-center">FY</Th>
                                <Th className="text-center">Type</Th>
                                <Th>Source of Funds</Th>
                                <Th className="text-center">Budget</Th>
                                <Th className="text-center">Created</Th>
                                <Th className="text-center">Status</Th>
                                <Th className="text-center pe-3">Action</Th>

                            </tr>

                        </thead>

                        <tbody>

                            {loading ? (
                                <tr>
                                    <td colSpan="10" className="text-center py-5">
                                        <div className="spinner-border" style={{ color: CRIMSON }} />
                                    </td>
                                </tr>
                            ) : visiblePPMPs.length === 0 ? (
                                <tr>
                                    <td colSpan="10" className="text-center py-4 text-muted">
                                        No PPMPs found.
                                    </td>
                                </tr>
                            ) : (
                                visiblePPMPs.map((ppmp) => {
                                    const matchingAPP = apps.find(
                                        (app) => Number(app.fiscal_year) === Number(ppmp.fiscal_year)
                                    );
                                    const attached = matchingAPP &&
                                        (ppmp.attached_app_ids || []).some((appId) => appId === matchingAPP.id);
                                    const classification = getProcurementClassificationListState(ppmp);
                                    return (
                                        <tr key={ppmp.id}>

                                            <td className="ps-3 text-nowrap fw-bold">
                                                {ppmp.ppmp_number || "-"}
                                            </td>

                                            <td style={{ minWidth: "155px" }}>
                                                <span
                                                    className="badge rounded-pill px-2 py-2"
                                                    title={classification.label}
                                                    style={{
                                                        backgroundColor: {
                                                            neutral: "#F3F4F6", info: "#EAF3FB", review: "#FFF3CD",
                                                            warning: "#FFF0E0", danger: "#FCE8E8", success: "#E7F4EA",
                                                        }[classification.tone],
                                                        color: {
                                                            neutral: "#5B6470", info: "#245B80", review: "#765B00",
                                                            warning: "#8A4B08", danger: "#9D2929", success: "#216B38",
                                                        }[classification.tone],
                                                        whiteSpace: "normal",
                                                        lineHeight: 1.2,
                                                    }}
                                                >
                                                    {classification.label}
                                                </span>
                                            </td>

                                            <td>{getDepartmentName(ppmp)}</td>

                                            <td className="text-center">{getFiscalYear(ppmp)}</td>

                                            <td className="text-center">{getPPMPType(ppmp)}</td>

                                            <td>{ppmp.source_of_funds || "-"}</td>

                                            <td className="text-center text-nowrap fw-bold">
                                                {formatCurrency(ppmp.total_budget)}
                                            </td>

                                            <td className="text-center text-nowrap">
                                                {formatDate(ppmp.created_at)}
                                            </td>

                                            <td className="text-center">
                                                <StatusBadge status={ppmp.status} />
                                            </td>

                                            <td className="text-center pe-3">
                                                <button
                                                    type="button"
                                                    className="btn btn-sm"
                                                    onClick={() => navigate(`/staff/ppmps/${ppmp.id}`)}
                                                    style={{
                                                        backgroundColor: CRIMSON,
                                                        color: "#fff",
                                                        borderRadius: "6px",
                                                        padding: "0.35rem 1.0rem",
                                                        fontSize: "0.8rem",
                                                        fontWeight: 600,
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    VIEW PPMP
                                                </button>
                                                {matchingAPP && !attached ? (
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm ms-2"
                                                        onClick={() => handleAttachPPMP(ppmp, matchingAPP)}
                                                        disabled={Boolean(attachingPPMPId)}
                                                        style={{
                                                            border: `1px solid ${CRIMSON}`,
                                                            color: CRIMSON,
                                                            backgroundColor: "#fff",
                                                            borderRadius: "6px",
                                                            padding: "0.35rem 0.7rem",
                                                            fontSize: "0.8rem",
                                                            fontWeight: 600,
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >
                                                        {attachingPPMPId === ppmp.id ? "ATTACHING..." : "ATTACH PPMP"}
                                                    </button>
                                                ) : !matchingAPP ? (
                                                    <div className="small text-muted mt-1">
                                                        {!appsLoaded ? "Checking eligible APP..." : appsError || `No APP for FY ${ppmp.fiscal_year}`}
                                                    </div>
                                                ) : (
                                                    <div className="small text-success mt-1">Attached to APP</div>
                                                )}
                                            </td>

                                        </tr>
                                    );
                                })
                            )}

                        </tbody>

                    </table>

                </div>

            </div>

            {/* Footer / pagination */}
            <div className="d-flex justify-content-between align-items-center mt-3">
                <span className="small text-muted">
                    Showing {filteredPPMPs.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filteredPPMPs.length)} of {filteredPPMPs.length} PPMPs
                </span>
                <nav>
                    <ul className="pagination pagination-sm mb-0">
                        <li className={`page-item ${safePage === 1 ? "disabled" : ""}`}>
                            <button className="page-link" onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}>
                                ‹
                            </button>
                        </li>
                        <CompactPageNumbers currentPage={safePage} totalPages={pageCount} onPageChange={setCurrentPage} />
                        <li className={`page-item ${safePage === pageCount ? "disabled" : ""}`}>
                            <button className="page-link" onClick={() => setCurrentPage((prev) => Math.min(prev + 1, pageCount))}>
                                ›
                            </button>
                        </li>
                    </ul>
                </nav>
            </div>

            <style>{`
                .ppmp-export-item:hover {
                    background-color: #F7F2F2 !important;
                }

                @media (max-width: 1100px) {
                    .ppmp-kpi-grid {
                        grid-template-columns: repeat(2, 1fr) !important;
                    }
                }

                @media (max-width: 600px) {
                    .ppmp-kpi-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </ProcurementLayout>
    );
};

export default PPMPManagementList;
