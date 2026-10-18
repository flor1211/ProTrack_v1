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
        const localView = new DataView(local.buffer);
        localView.setUint32(0, 0x04034b50, true);
        localView.setUint16(4, 20, true);
        localView.setUint16(6, 0x0800, true);
        localView.setUint16(8, 0, true);
        localView.setUint16(10, 0, true);
        localView.setUint16(12, 0x21, true);
        localView.setUint32(14, crc, true);
        localView.setUint32(18, data.length, true);
        localView.setUint32(22, data.length, true);
        localView.setUint16(26, nameBytes.length, true);
        localView.setUint16(28, 0, true);
        local.set(nameBytes, 30);
        chunks.push(local, data);

        const entry = new Uint8Array(46 + nameBytes.length);
        const entryView = new DataView(entry.buffer);
        entryView.setUint32(0, 0x02014b50, true);
        entryView.setUint16(4, 20, true);
        entryView.setUint16(6, 20, true);
        entryView.setUint16(8, 0x0800, true);
        entryView.setUint16(10, 0, true);
        entryView.setUint16(12, 0, true);
        entryView.setUint16(14, 0x21, true);
        entryView.setUint32(16, crc, true);
        entryView.setUint32(20, data.length, true);
        entryView.setUint32(24, data.length, true);
        entryView.setUint16(28, nameBytes.length, true);
        entryView.setUint32(42, offset, true);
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

export const XLSX_CELL_STYLE = {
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

const toExcelSerial = (date) =>
    (date.getTime() - date.getTimezoneOffset() * 60000) / 86400000 + 25569;

export const buildXlsxBlob = ({ sheetName, columns, rows }) => {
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
        columns.map((column, index) => textCell(`${letter(index)}1`, XLSX_CELL_STYLE.HEADER, column.header)).join("") +
        `</row>`;
    const bodyXml = rows
        .map((row, index) => {
            const rowNumber = index + 2;
            return (
                `<row r="${rowNumber}" ht="20" customHeight="1">` +
                row.map((cell, cellIndex) => cellXml(`${letter(cellIndex)}${rowNumber}`, cell)).join("") +
                `</row>`
            );
        })
        .join("");
    const sheetXml = `${XML_HEAD}
<worksheet xmlns="${SHEET_NS}">
<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="20"/>
<cols>${columns.map((column, index) => `<col min="${index + 1}" max="${index + 1}" width="${column.width}" customWidth="1"/>`).join("")}</cols>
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

export const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 0);
};

const escapeHtml = (value) =>
    String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

export const printTableAsPdf = ({
    documentTitle,
    title,
    rows,
    columns,
    fontFamily,
    recordCount,
}) => {
    const bodyHtml = rows
        .map((row) => {
            const cells = columns.map((column) => {
                const value = column.value(row);
                const alignment = column.align || "left";
                const emphasis = column.emphasis ? "font-weight:700;color:#8B0000;" : "";
                const content =
                    value && typeof value === "object" && "label" in value
                        ? `<span class="badge" style="background:${escapeHtml(value.bg)};color:${escapeHtml(value.color)}">${escapeHtml(value.label)}</span>`
                        : escapeHtml(value);
                return `<td style="text-align:${alignment};${emphasis}">${content}</td>`;
            }).join("");
            return `<tr>${cells}</tr>`;
        })
        .join("");
    const generated = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(documentTitle)}</title>
<style>
    @page { size: A4 landscape; margin: 14mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { margin: 0; font-family: ${fontFamily}; color: #1A1A1A; }
    h1 { margin: 0 0 4px; font-size: 20px; color: #8B0000; }
    .meta { margin: 0 0 14px; font-size: 12px; color: #8A8A8A; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    thead { display: table-header-group; }
    th { background: #8B0000; color: #fff; text-transform: uppercase; font-size: 11px;
         letter-spacing: 0.03em; padding: 9px 10px; border: 1px solid #8B0000; text-align: center; }
    td { padding: 8px 10px; border: 1px solid #E5E1DC; vertical-align: middle; }
    tr { page-break-inside: avoid; }
    tbody tr:nth-child(even) td { background: #FAF8F6; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 10.5px; font-weight: 700; white-space: nowrap; }
</style>
</head>
<body>
    <h1>${escapeHtml(title)}</h1>
    <p class="meta">Generated ${escapeHtml(generated)} &nbsp;|&nbsp; ${escapeHtml(recordCount)}</p>
    <table>
        <thead><tr>${columns.map((column) => `<th>${escapeHtml(column.header)}</th>`).join("")}</tr></thead>
        <tbody>${bodyHtml}</tbody>
    </table>
</body>
</html>`;

    const iframe = document.createElement("iframe");
    iframe.style.cssText =
        "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;";
    document.body.appendChild(iframe);

    const frameWindow = iframe.contentWindow;
    const frameDocument = frameWindow.document;
    frameDocument.open();
    frameDocument.write(html);
    frameDocument.close();

    const cleanup = () => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    };
    frameWindow.onafterprint = cleanup;

    setTimeout(() => {
        frameWindow.focus();
        frameWindow.print();
        setTimeout(cleanup, 60000);
    }, 300);
};
