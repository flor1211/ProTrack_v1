import CompactPageNumbers from '../../../components/CompactPageNumbers.jsx';
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import DepartmentLayout from "../../../layouts/DepartmentLayout";
import PageHeader from "../../../components/department/PageHeader";

import CreatePPMPModal from "../../../components/department/modals/CreatePPMPModal";
import PPMPUACSListCell from "../../../components/planning/ppmp/PPMPUACSListCell";

import { getPPMPs } from "../../../services/planningService";

import { useAlert } from "../../../contexts/useAlert";

/* ---------- Design tokens ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    /* ---------- KPI cards (same as Purchase Request List) ---------- */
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

    /* Matched to the same red-button pattern as exportBtn */
    viewDetailsBtn: {
        height: "34px",
        borderRadius: "8px",
        border: "none",
        padding: "0.35rem 1.0rem",
        fontSize: "0.75rem",
        fontWeight: 600,
        color: "var(--brand-primary-foreground)",
        backgroundColor: CRIMSON,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        whiteSpace: "nowrap",
        width: "120px",
        fontFamily,
    },
};

/* ---------- KPI icons (same style as Purchase Request List) ---------- */
const IconClipboard = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="6" y="4" width="12" height="17" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="9" y="2.5" width="6" height="3" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M9 11h6M9 15h6" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

const IconCheckCircle = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M8 12.5l2.5 2.5L16 9.5" stroke="var(--brand-primary)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconPen = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 20l4.2-.9L19 8.3a1.7 1.7 0 000-2.4l-1.9-1.9a1.7 1.7 0 00-2.4 0L4 14.8 3 20z" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M13 6.5l4.5 4.5" stroke="var(--brand-primary)" strokeWidth="1.7" />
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
        <path d="M12 3v12m0 0l-4-4m4 4l4-4" stroke="var(--brand-primary-foreground)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="var(--brand-primary-foreground)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconChevron = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 9l6 6 6-6" stroke="var(--brand-primary-foreground)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

/* ---------- Helpers ---------- */
const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

/* Letter month, same as the other list pages */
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

const getTypeBadge = (type) =>
    type === "SUPPLEMENTAL"
        ? { label: "Supplemental", bg: "#FFF3CD", color: "#8A6D00" }
        : { label: "Regular", bg: "#E6F4EA", color: "#1E7E34" };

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

/* Minimal ZIP writer (stored, no compression) - an .xlsx is just a ZIP of XML files */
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
const XF = {
    HEADER: 1,
    TEXT: 2,
    BOLD: 3,
    AMOUNT: 4,
    STATUS_GREEN: 5,
    STATUS_YELLOW: 6,
    DATE: 7,
    STATUS_GREY: 8,
    STATUS_RED: 9,
};

const XLSX_STYLES = `${XML_HEAD}
<styleSheet xmlns="${SHEET_NS}">
<numFmts count="2">
<numFmt numFmtId="164" formatCode="&quot;₱&quot;#,##0.00"/>
<numFmt numFmtId="165" formatCode="mmmm\\ d\\,\\ yyyy"/>
</numFmts>
<fonts count="7">
<font><sz val="11"/><name val="Calibri"/></font>
<font><b/><sz val="12"/><color rgb="FF__TENANT_FOREGROUND__"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><color rgb="FF1E7E34"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><color rgb="FF8A6D00"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><color rgb="FF6B6B6B"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><color rgb="FFC0392B"/><name val="Calibri"/></font>
</fonts>
<fills count="7">
<fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF__TENANT_BRAND__"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFE6F4EA"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFFFF3CD"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFF1F1F1"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFFCE6E6"/><bgColor indexed="64"/></patternFill></fill>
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
<cellXfs count="10">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
<xf numFmtId="0" fontId="3" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="4" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="5" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="6" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

/* Converts a local Date to an Excel serial date number */
const toExcelSerial = (date) =>
    (date.getTime() - date.getTimezoneOffset() * 60000) / 86400000 + 25569;

/*
 * columns: [{ header, width }]
 * rows:    array of arrays of cells -> { type: "text" | "number" | "date", value, style }
 */
const buildXlsxBlob = ({ sheetName, columns, rows }) => {
    const brand = getComputedStyle(document.documentElement).getPropertyValue("--brand-primary").trim() || "#8B0000";
    const foreground = getComputedStyle(document.documentElement).getPropertyValue("--brand-primary-foreground").trim() || "#FFFFFF";
    const brandHex = brand.replace("#", "").toUpperCase();
    const foregroundHex = foreground.replace("#", "").toUpperCase();
    const letter = (index) => String.fromCharCode(65 + index);
    const lastCol = letter(columns.length - 1);
    const lastRow = rows.length + 1;

    const textCell = (ref, style, value) =>
        `<c r="${ref}" s="${style}" t="inlineStr"><is><t>${escapeXml(value)}</t></is></c>`;
    const numberCell = (ref, style, value) =>
        `<c r="${ref}" s="${style}"><v>${value}</v></c>`;

    const cellXml = (ref, cell) => {
        if (cell.type === "number") {
            return numberCell(ref, cell.style, cell.value);
        }

        if (cell.type === "date") {
            return cell.value instanceof Date
                ? numberCell(ref, cell.style, toExcelSerial(cell.value))
                : textCell(ref, cell.style, "-");
        }

        return textCell(ref, cell.style, cell.value);
    };

    const headerXml =
        `<row r="1" ht="30" customHeight="1">` +
        columns.map((col, i) => textCell(`${letter(i)}1`, XF.HEADER, col.header)).join("") +
        `</row>`;

    const bodyXml = rows
        .map((row, index) => {
            const r = index + 2;

            return (
                `<row r="${r}" ht="20" customHeight="1">` +
                row.map((cell, i) => cellXml(`${letter(i)}${r}`, cell)).join("") +
                `</row>`
            );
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
            { name: "xl/styles.xml", content: XLSX_STYLES.replace("__TENANT_BRAND__", brandHex).replace("__TENANT_FOREGROUND__", foregroundHex) },
            { name: "xl/worksheets/sheet1.xml", content: sheetXml },
        ],
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
};

const PPMPList = () => {

    const navigate = useNavigate();
    const { showAlert } = useAlert();

    const [ppmps, setPPMPs] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showCreateModal, setShowCreateModal] = useState(false);

    const [search, setSearch] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [exportOpen, setExportOpen] = useState(false);
    const [exporting, setExporting] = useState(false);
    const exportMenuRef = useRef(null);
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        loadPPMPs();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, dateFrom, dateTo]);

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

    const loadPPMPs = async () => {

        try {
            const response = await getPPMPs();
            setPPMPs(response.data.data);
        } catch (error) {
            console.error(error);
            showAlert({
                type: "error",
                title: "An error occured",
                message: "Failed to load PPMP. Please try again."
            })

        } finally {

            setLoading(false);

        }

    };

    /* KPI counts (all PPMPs, not affected by the filters) */
    const statistics = useMemo(() => {
        return {
            total: ppmps.length,

            regular: ppmps.filter(
                (ppmp) => ppmp.ppmp_type !== "SUPPLEMENTAL"
            ).length,

            supplemental: ppmps.filter(
                (ppmp) => ppmp.ppmp_type === "SUPPLEMENTAL"
            ).length,
        };
    }, [ppmps]);

    const filteredPPMPs = useMemo(() => {
        const keyword = search.toLowerCase();
        const from = dateFrom ? new Date(`${dateFrom}T00:00:00`) : null;
        const to = dateTo ? new Date(`${dateTo}T23:59:59.999`) : null;

        return ppmps.filter((ppmp) => {
            const matchesSearch =
                keyword.length === 0 ||
                `fy ${ppmp.fiscal_year}`.toLowerCase().includes(keyword) ||
                ppmp.status?.toLowerCase().includes(keyword);

            const created = ppmp.created_at ? new Date(ppmp.created_at) : null;

            const matchesDateFrom = !from || (created && created >= from);
            const matchesDateTo = !to || (created && created <= to);

            return matchesSearch && matchesDateFrom && matchesDateTo;
        });
    }, [ppmps, search, dateFrom, dateTo]);

    /* ---------- Export (PDF / Excel) - exports the currently filtered list ---------- */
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
        filteredPPMPs.map((ppmp) => {
            const created = ppmp.created_at ? new Date(ppmp.created_at) : null;

            return {
                ppmpNumber: ppmp.ppmp_number || "-",
                fiscalYear: `FY ${ppmp.fiscal_year}`,
                type: getTypeBadge(ppmp.ppmp_type),
                source: ppmp.source_of_funds || "-",
                budget: Number(ppmp.total_budget || 0),
                created: created && !Number.isNaN(created.getTime()) ? created : null,
            };
        });

    const exportExcel = () => {
        const rows = buildExportRows();

        const blob = buildXlsxBlob({
            sheetName: "PPMP List",
            columns: [
                { header: "PPMP Number", width: 22 },
                { header: "Fiscal Year", width: 16 },
                { header: "Type", width: 18 },
                { header: "Source of Funds", width: 30 },
                { header: "Total Budget", width: 20 },
                { header: "Date Created", width: 24 },
            ],
            rows: rows.map((row) => [
                { type: "text", style: XF.BOLD, value: row.ppmpNumber },
                { type: "text", style: XF.TEXT, value: row.fiscalYear },
                {
                    type: "text",
                    style: row.type.label === "Supplemental" ? XF.STATUS_YELLOW : XF.STATUS_GREEN,
                    value: row.type.label.toUpperCase(),
                },
                { type: "text", style: XF.TEXT, value: row.source },
                { type: "number", style: XF.AMOUNT, value: row.budget },
                { type: "date", style: XF.DATE, value: row.created },
            ]),
        });

        downloadBlob(blob, `ppmp-list-${Date.now()}.xlsx`);
    };

    /* PDF: opens the browser's print dialog with a styled report - choose "Save as PDF" */
    const exportPdf = () => {
        const rows = buildExportRows();
        const brandPrimary = getComputedStyle(document.documentElement).getPropertyValue("--brand-primary").trim() || "#8B0000";
        const brandForeground = getComputedStyle(document.documentElement).getPropertyValue("--brand-primary-foreground").trim() || "#FFFFFF";

        const generated = new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });

        const bodyHtml = rows
            .map(
                (row) => `
                <tr>
                    <td class="pr">${escapeXml(row.ppmpNumber)}</td>
                    <td class="center">${escapeXml(row.fiscalYear)}</td>
                    <td class="center">
                        <span class="badge" style="background:${row.type.bg};color:${row.type.color}">
                            ${escapeXml(row.type.label.toUpperCase())}
                        </span>
                    </td>
                    <td>${escapeXml(row.source)}</td>
                    <td class="num">${escapeXml(formatCurrency(row.budget))}</td>
                    <td class="center">${escapeXml(row.created ? formatDate(row.created) : "-")}</td>
                </tr>`
            )
            .join("");

        const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>ppmp-list</title>
<style>
    @page { size: A4 landscape; margin: 14mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { margin: 0; font-family: ${fontFamily}; color: ${INK}; }
    h1 { margin: 0 0 4px; font-size: 20px; color: ${brandPrimary}; }
    .meta { margin: 0 0 14px; font-size: 12px; color: ${MUTED}; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    thead { display: table-header-group; }
    th { background: ${brandPrimary}; color: ${brandForeground}; text-transform: uppercase; font-size: 11px;
         letter-spacing: 0.03em; padding: 9px 10px; border: 1px solid ${brandPrimary}; text-align: center; }
    td { padding: 8px 10px; border: 1px solid ${BORDER}; vertical-align: middle; }
    tr { page-break-inside: avoid; }
    tbody tr:nth-child(even) td { background: #FAF8F6; }
    td.pr { font-weight: 700; color: ${brandPrimary}; white-space: nowrap; }
    td.num { text-align: right; white-space: nowrap; }
    td.center { text-align: center; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 10.5px; font-weight: 700; white-space: nowrap; }
</style>
</head>
<body>
    <h1>Project Procurement Management Plans</h1>
    <p class="meta">Generated ${escapeXml(generated)} &nbsp;|&nbsp; ${rows.length} PPMP${rows.length === 1 ? "" : "s"}</p>
    <table>
        <thead>
            <tr>
                <th>PPMP Number</th>
                <th>Fiscal Year</th>
                <th>Type</th>
                <th>Source of Funds</th>
                <th>Total Budget</th>
                <th>Date Created</th>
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

        if (filteredPPMPs.length === 0) return;

        try {
            setExporting(true);

            if (format === "excel") {
                await exportExcel();
            } else {
                await exportPdf();
            }
        } catch (err) {
            console.error(err);
            showAlert({
                type: "error",
                title: "An error occured",
                message: "Unable to export the list. Please try again."
            });
        } finally {
            setExporting(false);
        }
    };

    const pageCount = Math.max(1, Math.ceil(filteredPPMPs.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visiblePPMPs = filteredPPMPs.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (

        <DepartmentLayout>

            <PageHeader
                title="Project Procurement Management Plan"
                subtitle="Manage your department procurement plans."
                buttonText="+ Create PPMP"
                onButtonClick={() => setShowCreateModal(true)}
            />

            {/* KPI cards */}
            <div style={styles.cardGrid} className="ppmp-summary-grid">

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClipboard />
                        <p style={styles.statLabel}>TOTAL PPMPS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{statistics.total}</p>
                        <p style={styles.statSubtext}>All records</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCheckCircle />
                        <p style={styles.statLabel}>REGULAR</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{statistics.regular}</p>
                        <p style={styles.statSubtext}>Standard procurement plans</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconPen />
                        <p style={styles.statLabel}>SUPPLEMENTAL</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{statistics.supplemental}</p>
                        <p style={styles.statSubtext}>Additional authorized plans</p>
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
                        placeholder="Search by fiscal year or status..."
                        style={styles.searchInput}
                    />
                </div>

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

            <div className="border rounded">

                <div
                    className="d-flex align-items-center gap-2 px-3 py-3"
                    style={{ backgroundColor: "#ffffff", color: "var(--brand-primary)", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold">All PPMPs</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: "var(--brand-primary)" }}>

                                <th className="text-uppercase small fw-semibold py-3 ps-3" style={{ color: "var(--brand-primary-foreground)", backgroundColor: "var(--brand-primary)" }}>
                                    PPMP Number
                                </th>

                                <th className="text-uppercase small fw-semibold py-3" style={{ color: "var(--brand-primary-foreground)", backgroundColor: "var(--brand-primary)" }}>
                                    UACS Budget Classification
                                </th>

                                <th className="text-uppercase small fw-semibold py-3 text-center" style={{ color: "var(--brand-primary-foreground)", backgroundColor: "var(--brand-primary)" }}>
                                    Fiscal Year
                                </th>

                                <th className="text-uppercase small fw-semibold py-3 text-center" style={{ color: "var(--brand-primary-foreground)", backgroundColor: "var(--brand-primary)" }}>
                                    PPMP Type
                                </th>

                                <th className="text-uppercase small fw-semibold py-3 text-center" style={{ color: "var(--brand-primary-foreground)", backgroundColor: "var(--brand-primary)" }}>
                                    Source of Funds
                                </th>

                                <th className="text-uppercase small fw-semibold py-3 text-center" style={{ color: "var(--brand-primary-foreground)", backgroundColor: "var(--brand-primary)" }}>
                                    Total Budget
                                </th>

                                <th className="text-uppercase small fw-semibold py-3 text-center" style={{ color: "var(--brand-primary-foreground)", backgroundColor: "var(--brand-primary)" }}>
                                    Date Created
                                </th>

                                {/* <th className="text-uppercase small fw-semibold py-3 text-center" style={{ color: "var(--brand-primary-foreground)", backgroundColor: "var(--brand-primary)" }}>
                                    Status
                                </th> */}

                                <th
                                    width="150"
                                    className="text-uppercase small fw-semibold py-3 text-center pe-3"
                                    style={{ color: "var(--brand-primary-foreground)", backgroundColor: "var(--brand-primary)" }}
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
                                                colSpan="8"
                                                className="text-center py-5"
                                            >

                                                <div
                                                    className="spinner-border"
                                                    style={{ color: "var(--brand-primary)" }}
                                                />

                                            </td>

                                        </tr>

                                    )

                                    :

                                    visiblePPMPs.length === 0 ?

                                        (

                                            <tr>

                                                <td
                                                    colSpan="8"
                                                    className="text-center py-4 text-muted"
                                                >

                                                    No PPMP found.

                                                </td>

                                            </tr>

                                        )

                                        :

                                        visiblePPMPs.map((ppmp) => (

                                            <tr key={ppmp.id}>

                                                <td className="ps-3 fw-bold">
                                                    {ppmp.ppmp_number || "-"}
                                                </td>

                                                <td>
                                                    <PPMPUACSListCell
                                                        selection={ppmp.selected_uacs_object_code}
                                                        savedSubObjectCode={ppmp.selected_uacs_sub_object_code || null}
                                                    />
                                                </td>

                                                <td className="text-center">
                                                    FY {ppmp.fiscal_year}
                                                </td>

                                                <td className="text-center">
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            backgroundColor:
                                                                ppmp.ppmp_type === "SUPPLEMENTAL"
                                                                    ? "#FFF3CD"
                                                                    : "#E6F4EA",
                                                            color:
                                                                ppmp.ppmp_type === "SUPPLEMENTAL"
                                                                    ? "#8A6D00"
                                                                    : "#1E7E34",
                                                            fontWeight: 600,
                                                            fontSize: "0.75rem",
                                                        }}
                                                    >
                                                        {ppmp.ppmp_type === "SUPPLEMENTAL"
                                                            ? "Supplemental"
                                                            : "Regular"}
                                                    </span>
                                                </td>

                                                <td className="text-center">
                                                    {ppmp.source_of_funds || "-"}
                                                </td>

                                                <td className="fw-bold text-center">
                                                    ₱{Number(
                                                        ppmp.total_budget || 0
                                                    ).toLocaleString()}
                                                </td>

                                                <td className="text-center">
                                                    {new Date(
                                                        ppmp.created_at
                                                    ).toLocaleDateString()}
                                                </td>

                                                {/* <td className="text-center">
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            backgroundColor:
                                                                ppmp.status === "APPROVED"
                                                                    ? "#E6F4EA"
                                                                    : ppmp.status === "REJECTED"
                                                                        ? "#FDECEC"
                                                                        : "#FFF3CD",
                                                            color:
                                                                ppmp.status === "APPROVED"
                                                                    ? "#1E7E34"
                                                                    : ppmp.status === "REJECTED"
                                                                        ? "#B42318"
                                                                        : "#8A6D00",
                                                            fontWeight: 600,
                                                            fontSize: "0.75rem",
                                                        }}
                                                    >
                                                        {ppmp.status || "DRAFT"}
                                                    </span>
                                                </td> */}

                                                <td
                                                    className="text-center"
                                                    style={{ paddingRight: "0.75rem" }}
                                                >
                                                    <button
                                                        className="btn btn-sm"
                                                        onClick={() =>
                                                            navigate(
                                                                `/department/ppmps/${ppmp.id}`
                                                            )
                                                        }
                                                        style={styles.viewDetailsBtn}
                                                    >
                                                        View Details
                                                    </button>
                                                </td>

                                            </tr>

                                        ))

                            }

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

            <CreatePPMPModal

                show={showCreateModal}

                onClose={() =>
                    setShowCreateModal(false)
                }

                onSuccess={(ppmp) => {

                    setShowCreateModal(false);

                    navigate(
                        `/department/ppmps/${ppmp.id}`
                    );

                }}

            />

            <style>{`
                .ppmp-export-item:hover {
                    background-color: #F7F2F2 !important;
                }

                @media (max-width: 900px) {
                    .ppmp-summary-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>

        </DepartmentLayout>

    );

}

export default PPMPList;
