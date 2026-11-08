import { useEffect, useMemo, useRef, useState } from "react";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";
import ViewBudgetDetails from "../../../components/procurement/modals/ViewBudgetDetails";

import { getDepartmentBudgets } from "../../../services/planningService";

import { useAlert } from "../../../contexts/useAlert";

/* ---------- Design tokens ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack — matches Bootstrap's default so table, inputs,
   selects, and buttons all render the SAME typeface as PPMPManagementList. */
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
        fontSize: "22px",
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
        margin: "4px 0 0",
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
        backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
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

const IconLayers = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3l9 5-9 5-9-5 9-5z" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M3 13l9 5 9-5" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round"/>
    </svg>
);

const IconWallet = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="6" width="18" height="14" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7"/>
        <path d="M3 10h18" stroke="var(--brand-primary)" strokeWidth="1.7"/>
        <circle cx="17" cy="14" r="1.3" fill="var(--brand-primary)"/>
    </svg>
);

const IconClipboard = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7"/>
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7"/>
        <path d="M8 12h8M8 16h5" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
);

const IconPiggyBank = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 12a7 7 0 0 1 7-7h4a5 5 0 0 1 5 5v1l2 1-2 1v1a3 3 0 0 1-3 3h-1v2h-3v-2H9a5 5 0 0 1-5-5v0z" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round"/>
        <circle cx="9" cy="12" r="0.8" fill="var(--brand-primary)"/>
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
        <path d="M6 9l6 6 6-6" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const statusBadge = (status) => {
    if (status === "APPROVED") {
        return { label: "Approved", bg: "#E6F4EA", color: "#1E7E34" };
    }
    if (status === "CLOSED") {
        return { label: "Closed", bg: "#EAEAEA", color: "#555555" };
    }
    return { label: status, bg: "#FFF3CD", color: "#8A6D00" };
};

const tabLabels = ["All Budgets", "Approved", "Closed", "Pending"];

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
<font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><color rgb="FF1E7E34"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><color rgb="FF8A6D00"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><color rgb="FF6B6B6B"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><color rgb="FFC0392B"/><name val="Calibri"/></font>
</fonts>
<fills count="7">
<fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF8B0000"/><bgColor indexed="64"/></patternFill></fill>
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
            { name: "xl/styles.xml", content: XLSX_STYLES },
            { name: "xl/worksheets/sheet1.xml", content: sheetXml },
        ],
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
};

const DepartmentBudgetList = () => {
    const { showAlert } = useAlert();

    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [activeTab, setActiveTab] = useState("All Budgets");
    const [exportOpen, setExportOpen] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [selectedBudgetId, setSelectedBudgetId] = useState(null);
    const exportMenuRef = useRef(null);
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        fetchDepartmentBudgets();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [activeTab, search]);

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

    const fetchDepartmentBudgets = async () => {
        try {
            setLoading(true);

            const response = await getDepartmentBudgets();
            console.log(response.data.data);
            setBudgets(response.data.data);

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (value) => {
        return Number(value).toLocaleString("en-PH", {
            style: "currency",
            currency: "PHP",
        });
    };

    const filteredBudgets = useMemo(() => {
        const keyword = search.toLowerCase();

        return budgets.filter((budget) => {
            const matchesTab =
                activeTab === "All Budgets" ||
                (activeTab === "Pending" && budget.status !== "APPROVED" && budget.status !== "CLOSED") ||
                budget.status === activeTab.toUpperCase();

            const matchesSearch =
                keyword.length === 0 ||
                (budget.department_name || "").toLowerCase().includes(keyword) ||
                budget.fiscal_year.year.toString().includes(keyword) ||
                (budget.status || "").toLowerCase().includes(keyword);

            return matchesTab && matchesSearch;
        });
    }, [budgets, search, activeTab]);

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
        filteredBudgets.map((budget) => ({
            department: budget.department_name || "-",
            fiscalYear: `FY ${budget.fiscal_year.year}`,
            allocated: Number(budget.allocated_budget) || 0,
            committed: Number(budget.committed_budget) || 0,
            remaining: Number(budget.remaining_budget) || 0,
            status: statusBadge(budget.status),
        }));

    const getExcelStatusStyle = (label) => {
        if (label === "Approved") return XF.STATUS_GREEN;
        if (label === "Closed") return XF.STATUS_GREY;
        return XF.STATUS_YELLOW;
    };

    const exportExcel = () => {
        const rows = buildExportRows();

        const blob = buildXlsxBlob({
            sheetName: "Department Budgets",
            columns: [
                { header: "Department", width: 36 },
                { header: "Fiscal Year", width: 16 },
                { header: "Allocated", width: 22 },
                { header: "Committed", width: 22 },
                { header: "Remaining", width: 22 },
                { header: "Status", width: 18 },
            ],
            rows: rows.map((row) => [
                { type: "text", style: XF.BOLD, value: row.department },
                { type: "text", style: XF.TEXT, value: row.fiscalYear },
                { type: "number", style: XF.AMOUNT, value: row.allocated },
                { type: "number", style: XF.AMOUNT, value: row.committed },
                { type: "number", style: XF.AMOUNT, value: row.remaining },
                {
                    type: "text",
                    style: getExcelStatusStyle(row.status.label),
                    value: String(row.status.label).toUpperCase(),
                },
            ]),
        });

        downloadBlob(blob, `department-budgets-${Date.now()}.xlsx`);
    };

    /* PDF: opens the browser's print dialog with a styled report — choose "Save as PDF" */
    const exportPdf = () => {
        const rows = buildExportRows();
        const brandPrimary = getComputedStyle(document.documentElement)
            .getPropertyValue("--brand-primary")
            .trim() || "#8B0000";
        const brandForeground = getComputedStyle(document.documentElement)
            .getPropertyValue("--brand-primary-foreground")
            .trim() || "#fff";

        const generated = new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });

        const bodyHtml = rows
            .map(
                (row) => `
                <tr>
                    <td class="dept">${escapeXml(row.department)}</td>
                    <td class="center">${escapeXml(row.fiscalYear)}</td>
                    <td class="amount">${escapeXml(formatCurrency(row.allocated))}</td>
                    <td class="amount">${escapeXml(formatCurrency(row.committed))}</td>
                    <td class="amount">${escapeXml(formatCurrency(row.remaining))}</td>
                    <td class="center">
                        <span class="badge" style="background:${row.status.bg};color:${row.status.color}">
                            ${escapeXml(String(row.status.label).toUpperCase())}
                        </span>
                    </td>
                </tr>`
            )
            .join("");

        const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>department-budgets</title>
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
    td.dept { font-weight: 700; color: ${brandPrimary}; }
    td.center { text-align: center; }
    td.amount { text-align: right; white-space: nowrap; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 10.5px; font-weight: 700; white-space: nowrap; }
</style>
</head>
<body>
    <h1>Department Budgets</h1>
    <p class="meta">Generated ${escapeXml(generated)} &nbsp;|&nbsp; ${rows.length} department budget${rows.length === 1 ? "" : "s"}</p>
    <table>
        <thead>
            <tr>
                <th>Department</th>
                <th>Fiscal Year</th>
                <th>Allocated</th>
                <th>Committed</th>
                <th>Remaining</th>
                <th>Status</th>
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

        if (filteredBudgets.length === 0) return;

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
                type: "failed",
                title: "An error occured",
                message: "Unable to export the list. Please try again."
            });
        } finally {
            setExporting(false);
        }
    };

    const tabCounts = useMemo(() => {
        return tabLabels.reduce((acc, tab) => {
            if (tab === "All Budgets") {
                acc[tab] = budgets.length;
                return acc;
            }

            if (tab === "Pending") {
                acc[tab] = budgets.filter(
                    (budget) => budget.status !== "APPROVED" && budget.status !== "CLOSED"
                ).length;
                return acc;
            }

            const normalizedTab = tab.toUpperCase();
            acc[tab] = budgets.filter((budget) => budget.status === normalizedTab).length;
            return acc;
        }, {});
    }, [budgets]);

    const totalBudgets = filteredBudgets.length;

    const totalAllocated = filteredBudgets.reduce(
        (sum, item) => sum + Number(item.allocated_budget),
        0
    );

    const totalCommitted = filteredBudgets.reduce(
        (sum, item) => sum + Number(item.committed_budget),
        0
    );

    const totalRemaining = filteredBudgets.reduce(
        (sum, item) => sum + Number(item.remaining_budget),
        0
    );

    const pageCount = Math.max(1, Math.ceil(filteredBudgets.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleBudgets = filteredBudgets.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <ProcurementHeadLayout>

            <ProcurementPageHeader
                title="Department Budgets"
                subtitle="Monitor departmental budgets."
            />

            {/* KPI cards */}
            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconLayers />
                        <p style={styles.statLabel}>TOTAL BUDGETS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{totalBudgets}</p>
                    </div>
                    <p style={styles.statSubtext}>All department allocations</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconWallet />
                        <p style={styles.statLabel}>ALLOCATED BUDGET</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{formatCurrency(totalAllocated)}</p>
                    </div>
                    <p style={styles.statSubtext}>Total funds allocated</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClipboard />
                        <p style={styles.statLabel}>COMMITTED BUDGET</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{formatCurrency(totalCommitted)}</p>
                    </div>
                    <p style={styles.statSubtext}>Funds committed to date</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconPiggyBank />
                        <p style={styles.statLabel}>REMAINING BUDGET</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={{ ...styles.statValue, color: "#1E7E34" }}>{formatCurrency(totalRemaining)}</p>
                    </div>
                    <p style={styles.statSubtext}>Available for use</p>
                </div>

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
                        placeholder="Search department, fiscal year, or status..."
                        style={styles.searchInput}
                    />
                </div>

                <select
                    value={activeTab}
                    onChange={(e) => setActiveTab(e.target.value)}
                    style={styles.select}
                >
                    {tabLabels.map((tab) => (
                        <option key={tab} value={tab}>
                            {tab} ({tabCounts[tab] ?? 0})
                        </option>
                    ))}
                </select>

                <div ref={exportMenuRef} style={styles.exportWrap}>
                    <button
                        type="button"
                        style={styles.exportBtn}
                        onClick={() => setExportOpen((open) => !open)}
                        disabled={filteredBudgets.length === 0 || exporting}
                    >
                        <IconDownload />
                        {exporting ? "Exporting..." : "Export List"}
                        <IconChevron />
                    </button>

                    {exportOpen && (
                        <div style={styles.exportMenu}>
                            <button
                                type="button"
                                className="fy-export-item"
                                style={styles.exportMenuItem}
                                onClick={() => handleExport("excel")}
                            >
                                Export as Excel (.xlsx)
                            </button>
                            <button
                                type="button"
                                className="fy-export-item"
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
                    <span className="fw-bold" style={{ color: "var(--brand-primary)" }}>Department Budgets</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>
                                <th className="text-uppercase small fw-semibold py-3 ps-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Department</th>
                                <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Fiscal Year</th>
                                <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Allocated</th>
                                <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Remaining</th>
                                <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Status</th>
                                <th
                                    width="120"
                                    className="text-uppercase small fw-semibold py-3 pe-3  text-center"
                                    style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}
                                >
                                    Action
                                </th>
                            </tr>

                        </thead>

                        <tbody>

                            {loading ? (

                                <tr>
                                    <td colSpan="6" className="text-center py-5">
                                        <div className="spinner-border" style={{ color: "var(--brand-primary)" }} />
                                    </td>
                                </tr>

                            ) : visibleBudgets.length === 0 ? (

                                <tr>
                                    <td
                                        colSpan="6"
                                        className="text-center py-4 text-muted"
                                    >
                                        No department budgets found.
                                    </td>
                                </tr>

                            ) : (

                                visibleBudgets.map((budget) => {

                                    const badge = statusBadge(budget.status);

                                    return (

                                    <tr key={budget.id}>

                                        <td className="ps-3 fw-bold">{budget.department_name}</td>

                                        <td>FY {budget.fiscal_year.year}</td>

                                        <td className="fw-semibold">
                                            {formatCurrency(
                                                budget.allocated_budget
                                            )}
                                        </td>

                                        <td className="fw-semibold">
                                            {formatCurrency(
                                                budget.remaining_budget
                                            )}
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
                                                type="button"
                                                onClick={() => setSelectedBudgetId(budget.id)}
                                                className="btn btn-sm"
                                                style={{
                                                    backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)",
                                                    color: "#fff",
                                                    borderRadius: "6px",
                                                    padding: "0.35rem 1.0rem",
                                                    fontSize: "0.8rem",
                                                    fontWeight: 600,
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                VIEW DETAILS
                                            </button>

                                        </td>

                                    </tr>

                                );})

                            )}

                        </tbody>

                    </table>

                </div>

            </div>

            <div className="d-flex justify-content-between align-items-center mt-3">
                <span className="small text-muted">
                    Showing {filteredBudgets.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filteredBudgets.length)} of {filteredBudgets.length} department budgets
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
                                    style={safePage === index + 1 ? { backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)", borderColor: "var(--brand-primary)" } : {}}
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

            <ViewBudgetDetails
                show={selectedBudgetId !== null}
                onClose={() => setSelectedBudgetId(null)}
                budgetId={selectedBudgetId}
            />

            <style>{`
                .fy-export-item:hover {
                    background-color: #F7F2F2 !important;
                }
            `}</style>

        </ProcurementHeadLayout>
    );
};

export default DepartmentBudgetList;
