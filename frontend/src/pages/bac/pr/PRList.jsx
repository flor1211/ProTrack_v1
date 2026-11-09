import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import BACLayout from "../../../layouts/BACLayout";
import BACPageHeader from "../../../components/bac/BACPageHeader";

import { getBACProcurementActivities } from "../../../services/procurementService";

/* ---------- Design tokens ---------- */
const CRIMSON = "var(--brand-primary)";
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
        gridTemplateColumns: "repeat(3, 1fr)",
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
        color: "var(--brand-primary-foreground)",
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
const IconQueue = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7"/>
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7"/>
        <path d="M8 12h8M8 16h5" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
);

const IconClock = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7"/>
        <path d="M12 7v5l3 2" stroke="var(--brand-primary)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconCheckCircle = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7"/>
        <path d="M8 12.5l2.5 2.5L16 9.5" stroke="var(--brand-primary)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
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
        <path d="M12 3v12m0 0l-4-4m4 4l4-4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconChevron = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 9l6 6 6-6" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

/* ---------- Helpers ---------- */
const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

const formatMethod = (method) => {
    if (!method) return "-";

    return String(method)
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

/* Letter month, same as the Fiscal Year pages */
const formatDate = (date) => {
    if (!date) return "-";

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "-";

    return parsed.toLocaleString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const statusBadge = (status) => {
    if (status === "AWAITING_BAC") {
        return { label: "Needs Action", bg: "#FFF3CD", color: "#8A6D00" };
    }
    return { label: "In Progress", bg: "#E6F4EA", color: "#1E7E34" };
};

const statusOptions = ["ALL", "Needs Action", "In Progress"];

/* ---------- Export helpers (no external libraries needed) ---------- */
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

/* Minimal ZIP writer (stored, no compression) — an .xlsx is just a ZIP of XML files */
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

/* Cell styles (index = position in cellXfs below) */
const XF = { HEADER: 1, TEXT: 2, BOLD: 3, AMOUNT: 4, STATUS_GREEN: 5, STATUS_YELLOW: 6, DATE: 7 };

const XLSX_STYLES = `${XML_HEAD}
<styleSheet xmlns="${SHEET_NS}">
<numFmts count="2">
<numFmt numFmtId="164" formatCode="&quot;₱&quot;#,##0.00"/>
<numFmt numFmtId="165" formatCode="m/d/yyyy\\ h:mm\\ AM/PM"/>
</numFmts>
<fonts count="5">
<font><sz val="11"/><name val="Calibri"/></font>
<font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><color rgb="FF1E7E34"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><color rgb="FF8A6D00"/><name val="Calibri"/></font>
</fonts>
<fills count="5">
<fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF8B0000"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFE6F4EA"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFFFF3CD"/><bgColor indexed="64"/></patternFill></fill>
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
<cellXfs count="8">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
<xf numFmtId="0" fontId="3" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="4" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

/* Converts a local Date to an Excel serial date number */
const toExcelSerial = (date) =>
    (date.getTime() - date.getTimezoneOffset() * 60000) / 86400000 + 25569;

const buildXlsxBlob = (rows) => {
    const exportBrandPrimary = getComputedStyle(document.documentElement).getPropertyValue("--brand-primary").trim() || "#8B0000";
    const exportBrandForeground = getComputedStyle(document.documentElement).getPropertyValue("--brand-primary-foreground").trim() || "#FFFFFF";
    const toArgb = (color) => `FF${color.replace("#", "").toUpperCase()}`;
    const stylesXml = XLSX_STYLES
        .replace("FF8B0000", toArgb(exportBrandPrimary))
        .replace("rgb=\"FFFFFFFF\"", `rgb="${toArgb(exportBrandForeground)}"`);
    const headers = ["PR Number", "Department", "Procurement Method", "Amount", "Status", "BAC Started"];
    const widths = [22, 44, 26, 20, 18, 24];
    const letters = ["A", "B", "C", "D", "E", "F"];
    const lastRow = rows.length + 1;

    const textCell = (ref, style, value) =>
        `<c r="${ref}" s="${style}" t="inlineStr"><is><t>${escapeXml(value)}</t></is></c>`;
    const numberCell = (ref, style, value) =>
        `<c r="${ref}" s="${style}"><v>${value}</v></c>`;

    const headerXml =
        `<row r="1" ht="30" customHeight="1">` +
        headers.map((heading, i) => textCell(`${letters[i]}1`, XF.HEADER, heading)).join("") +
        `</row>`;

    const bodyXml = rows
        .map((row, index) => {
            const r = index + 2;
            const statusStyle = row.status.label === "Needs Action" ? XF.STATUS_YELLOW : XF.STATUS_GREEN;

            return (
                `<row r="${r}" ht="20" customHeight="1">` +
                textCell(`A${r}`, XF.BOLD, row.prNumber) +
                textCell(`B${r}`, XF.TEXT, row.department) +
                textCell(`C${r}`, XF.TEXT, row.method) +
                numberCell(`D${r}`, XF.AMOUNT, row.amount) +
                textCell(`E${r}`, statusStyle, row.status.label.toUpperCase()) +
                (row.started
                    ? numberCell(`F${r}`, XF.DATE, toExcelSerial(row.started))
                    : textCell(`F${r}`, XF.DATE, "-")) +
                `</row>`
            );
        })
        .join("");

    const sheetXml = `${XML_HEAD}
<worksheet xmlns="${SHEET_NS}">
<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="20"/>
<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>
<sheetData>${headerXml}${bodyXml}</sheetData>
<autoFilter ref="A1:F${lastRow}"/>
</worksheet>`;

    const workbookXml = `${XML_HEAD}
<workbook xmlns="${SHEET_NS}" xmlns:r="${REL_NS}">
<sheets><sheet name="BAC Queue" sheetId="1" r:id="rId1"/></sheets>
<definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">'BAC Queue'!$A$1:$F$${lastRow}</definedName></definedNames>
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
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
};

const BACPRList = () => {
    const navigate = useNavigate();

    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [exportOpen, setExportOpen] = useState(false);
    const [exporting, setExporting] = useState(false);
    const exportMenuRef = useRef(null);
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        loadActivities();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter, dateFrom, dateTo]);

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

    const loadActivities = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getBACProcurementActivities();
            const data = response?.data?.data ?? response?.data;

            setActivities(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);

            setError(
                err?.response?.data?.message ??
                "Unable to load BAC procurement activities."
            );
        } finally {
            setLoading(false);
        }
    };

    const needsActionCount = activities.filter(
        (item) => item.status === "AWAITING_BAC"
    ).length;

    const inProgressCount = activities.filter(
        (item) => item.status === "BAC_IN_PROGRESS"
    ).length;

    const filteredActivities = useMemo(() => {
        const keyword = search.toLowerCase();
        const from = dateFrom ? new Date(`${dateFrom}T00:00:00`) : null;
        const to = dateTo ? new Date(`${dateTo}T23:59:59.999`) : null;

        return activities.filter((activity) => {
            const pr = activity?.purchase_request || {};
            const badge = statusBadge(activity.status);

            const matchesStatus =
                statusFilter === "ALL" || badge.label === statusFilter;

            const matchesSearch =
                keyword.length === 0 ||
                String(pr.pr_number || "").toLowerCase().includes(keyword) ||
                String(pr.department || "").toLowerCase().includes(keyword) ||
                formatMethod(activity.procurement_method).toLowerCase().includes(keyword);

            const started = activity.bac_started_at
                ? new Date(activity.bac_started_at)
                : null;
            const hasValidDate = started && !Number.isNaN(started.getTime());

            const matchesDateFrom = !from || (hasValidDate && started >= from);
            const matchesDateTo = !to || (hasValidDate && started <= to);

            return matchesStatus && matchesSearch && matchesDateFrom && matchesDateTo;
        });
    }, [activities, search, statusFilter, dateFrom, dateTo]);

    /* ---------- Export (PDF / Excel) — exports the currently filtered list ---------- */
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

    const buildExportRows = () =>
        filteredActivities.map((activity) => {
            const pr = activity?.purchase_request || {};
            const started = activity.bac_started_at
                ? new Date(activity.bac_started_at)
                : null;

            return {
                prNumber: pr.pr_number || "-",
                department: pr.department || "-",
                method: formatMethod(activity.procurement_method),
                amount: Number(pr.total_amount || 0),
                status: statusBadge(activity.status),
                started: started && !Number.isNaN(started.getTime()) ? started : null,
            };
        });

    const exportExcel = () => {
        downloadBlob(buildXlsxBlob(buildExportRows()), `bac-queue-${Date.now()}.xlsx`);
    };

    /* PDF: opens the browser's print dialog with a styled report — choose "Save as PDF" */
    const exportPdf = () => {
        const exportBrandPrimary = getComputedStyle(document.documentElement).getPropertyValue("--brand-primary").trim() || "#8B0000";
        const exportBrandForeground = getComputedStyle(document.documentElement).getPropertyValue("--brand-primary-foreground").trim() || "#FFFFFF";
        const rows = buildExportRows();

        const generated = new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });

        const bodyHtml = rows
            .map(
                (row) => `
                <tr>
                    <td class="pr">${escapeXml(row.prNumber)}</td>
                    <td>${escapeXml(row.department)}</td>
                    <td>${escapeXml(row.method)}</td>
                    <td class="num">${escapeXml(formatCurrency(row.amount))}</td>
                    <td class="center">
                        <span class="badge" style="background:${row.status.bg};color:${row.status.color}">
                            ${escapeXml(row.status.label.toUpperCase())}
                        </span>
                    </td>
                    <td class="center">${escapeXml(row.started ? formatDate(row.started) : "-")}</td>
                </tr>`
            )
            .join("");

        const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>bac-queue</title>
<style>
    @page { size: A4 landscape; margin: 14mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { margin: 0; font-family: ${fontFamily}; color: ${INK}; }
    h1 { margin: 0 0 4px; font-size: 20px; color: ${exportBrandPrimary}; }
    .meta { margin: 0 0 14px; font-size: 12px; color: ${MUTED}; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    thead { display: table-header-group; }
    th { background: ${exportBrandPrimary}; color: ${exportBrandForeground}; text-transform: uppercase; font-size: 11px;
         letter-spacing: 0.03em; padding: 9px 10px; border: 1px solid ${exportBrandPrimary}; text-align: center; }
    td { padding: 8px 10px; border: 1px solid ${BORDER}; vertical-align: middle; }
    tr { page-break-inside: avoid; }
    tbody tr:nth-child(even) td { background: #FAF8F6; }
    td.pr { font-weight: 700; color: ${exportBrandPrimary}; white-space: nowrap; }
    td.num { text-align: right; white-space: nowrap; }
    td.center { text-align: center; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 10.5px; font-weight: 700; white-space: nowrap; }
</style>
</head>
<body>
    <h1>BAC Queue</h1>
    <p class="meta">Generated ${escapeXml(generated)} &nbsp;|&nbsp; ${rows.length} request${rows.length === 1 ? "" : "s"}</p>
    <table>
        <thead>
            <tr>
                <th>PR Number</th>
                <th>Department</th>
                <th>Procurement Method</th>
                <th>Amount</th>
                <th>Status</th>
                <th>BAC Started</th>
            </tr>
        </thead>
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

    const handleExport = async (format) => {
        setExportOpen(false);

        if (filteredActivities.length === 0) return;

        try {
            setExporting(true);

            if (format === "excel") {
                await exportExcel();
            } else {
                await exportPdf();
            }
        } catch (err) {
            console.error(err);
            setError("Unable to export the list. Please try again.");
        } finally {
            setExporting(false);
        }
    };

    const pageCount = Math.max(1, Math.ceil(filteredActivities.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleActivities = filteredActivities.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    return (
        <BACLayout>
            <BACPageHeader
                title="BAC Queue"
                subtitle="View procurement requests assigned to the BAC."
            />

            {error && (
                <div
                    className="alert"
                    style={{
                        backgroundColor: "#FCE6E6",
                        border: "1px solid #F1C8C8",
                        color: "#A42B2B",
                        fontFamily,
                    }}
                >
                    {error}
                </div>
            )}

            {/* KPI cards */}
            <div style={styles.cardGrid} className="bac-summary-grid">

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconQueue />
                        <p style={styles.statLabel}>TOTAL REQUESTS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{activities.length}</p>
                        <p style={styles.statSubtext}>Assigned to the BAC</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClock />
                        <p style={styles.statLabel}>NEEDS ACTION</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{needsActionCount}</p>
                        <p style={styles.statSubtext}>Awaiting BAC</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCheckCircle />
                        <p style={styles.statLabel}>IN PROGRESS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{inProgressCount}</p>
                        <p style={styles.statSubtext}>Being processed</p>
                    </div>
                </div>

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
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by PR number, department or method..."
                        style={styles.searchInput}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={styles.select}
                >
                    {statusOptions.map((opt) => (
                        <option key={opt} value={opt}>
                            {opt === "ALL" ? "All Status" : opt}
                        </option>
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
                        style={styles.exportBtn}
                        onClick={() => setExportOpen((open) => !open)}
                        disabled={filteredActivities.length === 0 || exporting}
                    >
                        <IconDownload />
                        {exporting ? "Exporting..." : "Export List"}
                        <IconChevron />
                    </button>

                    {exportOpen && (
                        <div style={styles.exportMenu}>
                            <button
                                type="button"
                                className="bac-export-item"
                                style={styles.exportMenuItem}
                                onClick={() => handleExport("excel")}
                            >
                                Export as Excel (.xlsx)
                            </button>
                            <button
                                type="button"
                                className="bac-export-item"
                                style={styles.exportMenuItem}
                                onClick={() => handleExport("pdf")}
                            >
                                Export as PDF (.pdf)
                            </button>
                        </div>
                    )}
                </div>

            </div>

            {/* Table */}
            <div className="border rounded">

                <div
                    className="d-flex align-items-center px-3 py-3"
                    style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold" style={{ color: "var(--brand-primary)" }}>Procurement Requests</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: "var(--brand-primary)" }}>

                                <th className="text-uppercase small fw-semibold py-3 ps-3 " style={{ backgroundColor: "var(--brand-primary)" }}>PR Number</th>

                                <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)" }}>Department</th>

                                <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)" }}>Procurement Method</th>

                                <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)" }}>Amount</th>

                                <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)" }}>Status</th>

                                <th
                                    width="120"
                                    className="text-uppercase small fw-semibold py-3 text-center"
                                    style={{ backgroundColor: "var(--brand-primary)" }}
                                >
                                    Action
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {

                                loading ?

                                    (

                                        <tr>

                                            <td
                                                colSpan="6"
                                                className="text-center py-5"
                                            >

                                                <div className="spinner-border" style={{ color: "var(--brand-primary)" }} />

                                            </td>

                                        </tr>

                                    )

                                    :

                                    visibleActivities.length === 0 ?

                                        (
                                            <tr>
                                                <td colSpan="6" className="text-center py-4 text-muted">
                                                    {activities.length === 0
                                                        ? "No procurement requests currently require BAC processing."
                                                        : "No procurement requests found."}
                                                </td>
                                            </tr>
                                        )

                                        :

                                        visibleActivities.map((activity) => {

                                            const pr = activity?.purchase_request || {};
                                            const badge = statusBadge(activity.status);

                                            return (

                                            <tr
                                                key={activity.id}
                                                onClick={() =>
                                                    navigate(
                                                        `/bac/procurement/${pr.id}`
                                                    )
                                                }
                                                style={{ cursor: "pointer" }}
                                            >

                                                <td className="ps-3 fw-bold" style={{ color: CRIMSON }}>

                                                    {pr.pr_number || "-"}

                                                </td>

                                                <td>

                                                    {pr.department || "-"}

                                                </td>

                                                <td>

                                                    {formatMethod(activity.procurement_method)}

                                                </td>

                                                <td className="text-nowrap">

                                                    {formatCurrency(pr.total_amount)}

                                                </td>

                                                <td>

                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            backgroundColor: badge.bg,
                                                            color: badge.color,
                                                            fontWeight: 600,
                                                            fontSize: "0.75rem",
                                                        }}
                                                    >
                                                        {badge.label}
                                                    </span>

                                                </td>

                                                <td className="text-center">

                                                    <button
                                                        className="btn btn-sm"
                                                        onClick={(event) => {
                                                            event.stopPropagation();
                                                            navigate(`/bac/pr/${pr.id}`);
                                                        }}
                                                        style={{
                                                            backgroundColor: "var(--brand-primary)",
                                                            color: "#fff",
                                                            borderRadius: "6px",
                                                            padding: "0.35rem 1.0rem",
                                                            fontSize: "0.8rem",
                                                            fontWeight: 600,
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >
                                                        OPEN
                                                    </button>

                                                </td>

                                            </tr>

                                        );})

                            }

                        </tbody>

                    </table>

                </div>

            </div>

            {/* Footer / pagination */}
            <div className="d-flex justify-content-between align-items-center mt-3">
                <span className="small text-muted">
                    Showing {filteredActivities.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filteredActivities.length)} of {filteredActivities.length} requests
                </span>
                <nav>
                    <ul className="pagination pagination-sm mb-0">
                        <li className={`page-item ${safePage === 1 ? "disabled" : ""}`}>
                            <button className="page-link" onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}>
                                ‹
                            </button>
                        </li>
                        {Array.from({ length: pageCount }, (_, index) => (
                            <li className={`page-item ${safePage === index + 1 ? "active" : ""}`} key={index + 1}>
                                <button
                                    className="page-link"
                                    style={safePage === index + 1 ? { backgroundColor: "var(--brand-primary)", borderColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" } : {}}
                                    onClick={() => setCurrentPage(index + 1)}
                                >
                                    {index + 1}
                                </button>
                            </li>
                        ))}
                        <li className={`page-item ${safePage === pageCount ? "disabled" : ""}`}>
                            <button className="page-link" onClick={() => setCurrentPage((prev) => Math.min(prev + 1, pageCount))}>
                                ›
                            </button>
                        </li>
                    </ul>
                </nav>
            </div>

            <style>{`
                .bac-export-item:hover {
                    background-color: #F7F2F2 !important;
                }

                @media (max-width: 900px) {
                    .bac-summary-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </BACLayout>
    );
};

export default BACPRList;
