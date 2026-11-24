"""Editable Word document generation for PPMPs.

Layout copied from the official PPMP print-out (TCPDF sample):
13 x 8.5 in landscape, Arial 10 pt table on page 1, unbordered
Times 9 pt signature page on page 2, italic reference footer with
"Page X of Y".
"""
from decimal import Decimal
from io import BytesIO

from docx import Document
from docx.enum.section import WD_ORIENT
from docx.enum.table import (
    WD_CELL_VERTICAL_ALIGNMENT,
    WD_ROW_HEIGHT_RULE,
)
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_LINE_SPACING, WD_TAB_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, Twips

SANS = "Arial"
SERIF = "Times New Roman"
GREY = "C0C0C0"

# Column widths in twips (1 pt = 20 twips); total 17,000 = 850 pt.
#   CATEGORY | DESCRIPTION | EST. BUDGET | UNIT COST | (Qty | Amount) x 4
COLS = [2600, 3000, 1400, 1200] + [800, 1400] * 4
TABLE_W = sum(COLS)

TCPR_ORDER = [
    "tcW", "gridSpan", "hMerge", "vMerge", "tcBorders", "shd",
    "noWrap", "tcMar", "textDirection", "tcFitText", "vAlign", "hideMark",
]


# ---------------------------------------------------------------------------
# Low-level helpers
# ---------------------------------------------------------------------------
def _put_tcpr(cell, element):
    """Insert a tcPr child in schema order (Word is strict about this)."""
    tc_pr = cell._tc.get_or_add_tcPr()
    name = element.tag.split("}")[1]
    for old in tc_pr.findall(qn("w:" + name)):
        tc_pr.remove(old)
    position = TCPR_ORDER.index(name)
    for child in list(tc_pr):
        child_name = child.tag.split("}")[1]
        if child_name in TCPR_ORDER and TCPR_ORDER.index(child_name) > position:
            child.addprevious(element)
            return
    tc_pr.append(element)


def _borders(cell, on=True):
    borders = OxmlElement("w:tcBorders")
    for side in ("top", "left", "bottom", "right"):
        node = OxmlElement("w:" + side)
        if on:
            node.set(qn("w:val"), "single")
            node.set(qn("w:sz"), "4")
            node.set(qn("w:space"), "0")
            node.set(qn("w:color"), "000000")
        else:
            node.set(qn("w:val"), "nil")
        borders.append(node)
    _put_tcpr(cell, borders)


def _margins(cell, left=57, right=57, top=0, bottom=0):
    margins = OxmlElement("w:tcMar")
    for side, value in (("top", top), ("left", left), ("bottom", bottom), ("right", right)):
        node = OxmlElement("w:" + side)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")
        margins.append(node)
    _put_tcpr(cell, margins)


def _shade(cell, fill=GREY):
    shade = OxmlElement("w:shd")
    shade.set(qn("w:val"), "clear")
    shade.set(qn("w:color"), "auto")
    shade.set(qn("w:fill"), fill)
    _put_tcpr(cell, shade)


def _run(paragraph, text, *, font=SANS, size=10, bold=False, italic=False, underline=False):
    run = paragraph.add_run(text)
    run.bold = bold
    run.italic = italic
    run.underline = underline
    run.font.name = font
    run.font.size = Pt(size)
    run._element.get_or_add_rPr().get_or_add_rFonts().set(qn("w:eastAsia"), font)
    return run


def _para(paragraph, *, align=WD_ALIGN_PARAGRAPH.LEFT, line=12.5, before=0, after=0):
    fmt = paragraph.paragraph_format
    paragraph.alignment = align
    fmt.space_before = Pt(before)
    fmt.space_after = Pt(after)
    fmt.line_spacing_rule = WD_LINE_SPACING.EXACTLY
    fmt.line_spacing = Pt(line)
    return paragraph


def _write(cell, text="", *, first=True, align=WD_ALIGN_PARAGRAPH.LEFT, bold=False,
           size=10, font=SANS, line=12.5, before=0, after=0, italic=False, underline=False):
    paragraph = cell.paragraphs[0] if first else cell.add_paragraph()
    _para(paragraph, align=align, line=line, before=before, after=after)
    _run(paragraph, "" if text is None else str(text), font=font, size=size,
         bold=bold, italic=italic, underline=underline)
    return paragraph


def _field(paragraph, instruction, *, size=8, italic=True, font=SANS):
    """Insert a complex field (PAGE / NUMPAGES) with a placeholder result."""
    def part(kind=None, text=None, instr=None):
        run = OxmlElement("w:r")
        props = OxmlElement("w:rPr")
        fonts = OxmlElement("w:rFonts")
        fonts.set(qn("w:ascii"), font)
        fonts.set(qn("w:hAnsi"), font)
        props.append(fonts)
        if italic:
            props.append(OxmlElement("w:i"))
        size_node = OxmlElement("w:sz")
        size_node.set(qn("w:val"), str(int(size * 2)))
        props.append(size_node)
        run.append(props)
        if kind:
            node = OxmlElement("w:fldChar")
            node.set(qn("w:fldCharType"), kind)
            run.append(node)
        if instr:
            node = OxmlElement("w:instrText")
            node.set(qn("xml:space"), "preserve")
            node.text = f" {instr} "
            run.append(node)
        if text is not None:
            node = OxmlElement("w:t")
            node.text = text
            run.append(node)
        paragraph._p.append(run)

    part(kind="begin")
    part(instr=instruction)
    part(kind="separate")
    part(text="1")
    part(kind="end")


def _money(value):
    return f"{Decimal(value or 0):,.2f}"


def _qty(value):
    """1000 -> '1000', Decimal('2.50') -> '2.5', None -> '0'."""
    if value is None:
        return "0"
    return format(Decimal(str(value)).normalize(), "f")


def _ordinal(q):
    return {1: "1st", 2: "2nd", 3: "3rd"}.get(q, "4th")


# ---------------------------------------------------------------------------
# Document builder
# ---------------------------------------------------------------------------
def build_ppmp_docx(ppmp):
    """Build the 2-page landscape PPMP: item schedule + signature page."""
    subcode = ppmp.selected_uacs_sub_object_code
    if not subcode or subcode.level != "SUB_OBJECT_CODE":
        raise ValueError("A final UACS Sub-Object Code must be selected before export.")

    doc = Document()
    section = doc.sections[0]
    section.orientation = WD_ORIENT.LANDSCAPE
    section.page_width, section.page_height = Inches(13), Inches(8.5)
    section.left_margin = section.right_margin = Pt(42.5)
    section.top_margin = Pt(42.5)
    section.bottom_margin = Pt(46)
    section.header_distance = Pt(20)
    section.footer_distance = Pt(22)

    normal = doc.styles["Normal"]
    normal.font.name = SANS
    normal.font.size = Pt(10)
    normal._element.get_or_add_rPr().get_or_add_rFonts().set(qn("w:eastAsia"), SANS)
    normal.paragraph_format.space_before = Pt(0)
    normal.paragraph_format.space_after = Pt(0)

    # ---- title block: 3 centred bold 14 pt lines -----------------------
    for text in (
        f"PROJECT PROCUREMENT MANAGEMENT PLAN (PPMP) {ppmp.fiscal_year}",
        getattr(ppmp.tenant, "organization_name", "") or "",
        f"Fund Source: {ppmp.source_of_funds or ''}",
    ):
        paragraph = doc.add_paragraph()
        _para(paragraph, align=WD_ALIGN_PARAGRAPH.CENTER, line=17.5)
        _run(paragraph, text, size=14, bold=True)

    # ---- END-USER/UNIT line (italic 12 pt, unit name underlined) -------
    end_user = doc.add_paragraph()
    _para(end_user, line=15, before=24, after=8)
    _run(end_user, "END-USER/UNIT: ", size=12, italic=True)
    _run(end_user, getattr(ppmp.department, "name", "") or "", size=12, italic=True, underline=True)

    # ---- schedule table ------------------------------------------------
    items = list(ppmp.items.all())
    n = len(items)
    R_PROJECT = 3
    R_ITEM0 = 4
    R_SUB = R_ITEM0 + n
    R_GAP = R_SUB + 1
    R_GRAND = R_SUB + 2
    table = doc.add_table(rows=R_GRAND + 1, cols=len(COLS))
    table.autofit = False

    # fixed layout and the sample's exact widths
    tbl_pr = table._tbl.tblPr
    tbl_w = tbl_pr.find(qn("w:tblW"))
    if tbl_w is None:
        tbl_w = OxmlElement("w:tblW")
        tbl_pr.insert(0, tbl_w)
    tbl_w.set(qn("w:w"), str(TABLE_W))
    tbl_w.set(qn("w:type"), "dxa")
    for grid_col, width in zip(table._tbl.tblGrid.findall(qn("w:gridCol")), COLS):
        grid_col.set(qn("w:w"), str(width))
    zoom = doc.settings.element.find(qn("w:zoom"))
    if zoom is not None and zoom.get(qn("w:percent")) is None:
        zoom.set(qn("w:percent"), "100")

    def prep(row, spans):
        """Horizontally merge a row and style its cells; return them."""
        cells = []
        for start, end in spans:
            if end > start:
                table.cell(row, start).merge(table.cell(row, end))
            cell = table.cell(row, start)
            cell.width = Twips(sum(COLS[start:end + 1]))
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP
            _margins(cell)
            _borders(cell)
            cells.append(cell)
        table.rows[row].height = Pt(12.5)
        table.rows[row].height_rule = WD_ROW_HEIGHT_RULE.AT_LEAST
        return cells

    single = [(i, i) for i in range(len(COLS))]
    quarter_pairs = [(4 + 2 * q, 5 + 2 * q) for q in range(4)]

    prep(0, [(0, 0), (1, 1), (2, 2), (3, 3), (4, 11)])
    prep(1, [(0, 0), (1, 1), (2, 2), (3, 3)] + quarter_pairs)
    prep(2, single)
    prep(R_PROJECT, [(0, 0), (1, 11)])
    item_rows = [prep(R_ITEM0 + i, single) for i in range(n)]
    sub_cells = prep(R_SUB, single)
    prep(R_GAP, single)
    grand_cells = prep(R_GRAND, single)

    # vertical merges: four left header cells, and the category cell
    for col in range(4):
        table.cell(0, col).merge(table.cell(2, col))
    if n:
        table.cell(R_PROJECT, 0).merge(table.cell(R_ITEM0 + n - 1, 0))

    C = WD_ALIGN_PARAGRAPH.CENTER
    R = WD_ALIGN_PARAGRAPH.RIGHT

    # header text
    _write(table.cell(0, 0), "CATEGORY", align=C)
    _write(table.cell(0, 1), "GENERAL DESCRIPTION", align=C)
    _write(table.cell(0, 1), "OF PAPS", align=C, first=False)
    _write(table.cell(0, 2), "ESTIMATED", align=C)
    _write(table.cell(0, 2), "BUDGET", align=C, first=False)
    _write(table.cell(0, 3), "UNIT COST", align=C)
    _write(table.cell(0, 4), "SCHEDULE/MILESTONE OF ACTIVITIES", align=C)
    for q, (start, _end) in enumerate(quarter_pairs, start=1):
        _write(table.cell(1, start), f"{_ordinal(q)} Quarter", align=C)
        _write(table.cell(2, start), "Qty", align=C)
        _write(table.cell(2, start + 1), "Amount", align=C)

    # category + project row
    category = " ".join(filter(None, [subcode.sub_object_code]))
    _write(table.cell(R_PROJECT, 0), category)
    _write(table.cell(R_PROJECT, 1), ppmp.project_description or "")

    # item rows
    quarter_totals = {f"Q{i}": Decimal("0.00") for i in range(1, 5)}
    budget_total = Decimal("0.00")
    for index, item in enumerate(items):
        unit_cost = Decimal(item.estimated_unit_cost or 0)
        budget = Decimal(item.quantity) * unit_cost
        budget_total += budget
        name = item.requested_product_name or getattr(item.product, "name", "") or "Item"
        description = name
        if item.specification:
            description += "\n" + str(item.specification)

        row = item_rows[index]
        for cell in row[2:]:
            _margins(cell, right=114)
        _write(row[1], description)
        _write(row[2], _money(budget), align=R)
        _write(row[3], _money(unit_cost), align=R)

        allocations = {a.quarter: a.quantity for a in item.quarter_allocations.all()}
        for q in range(1, 5):
            key = f"Q{q}"
            qty = allocations.get(key)
            amount = Decimal(qty or 0) * unit_cost
            quarter_totals[key] += amount
            _write(row[4 + (q - 1) * 2], _qty(qty), align=C)
            _write(row[5 + (q - 1) * 2], _money(amount), align=R)

    # SUB TOTAL / blank row / GRAND TOTAL
    for cells, label in ((sub_cells, "SUB TOTAL"), (grand_cells, "GRAND TOTAL")):
        for cell in cells[1:]:
            _shade(cell)
        for cell in cells[2:]:
            _margins(cell, right=114)
        _write(cells[1], label)
        _write(cells[2], _money(budget_total), align=R)
        for q in range(4):
            _write(cells[5 + q * 2], _money(quarter_totals[f"Q{q + 1}"]), align=R)

    # repeat the three header rows on every page
    for row in table.rows[:3]:
        props = row._tr.get_or_add_trPr()
        repeat = OxmlElement("w:tblHeader")
        repeat.set(qn("w:val"), "true")
        props.append(repeat)

    # ---- page 2: signatures --------------------------------------------
    breaker = doc.add_paragraph()
    _para(breaker, line=1)
    breaker.add_run().add_break(WD_BREAK.PAGE)

    signatures = doc.add_table(rows=2, cols=2)
    signatures.autofit = False
    sig_tbl_w = signatures._tbl.tblPr.find(qn("w:tblW"))
    if sig_tbl_w is not None:
        sig_tbl_w.set(qn("w:w"), "17000")
        sig_tbl_w.set(qn("w:type"), "dxa")
    for grid_col in signatures._tbl.tblGrid.findall(qn("w:gridCol")):
        grid_col.set(qn("w:w"), "8500")

    signatories = [
        ("Prepared by:", ppmp.created_by),
        ("Reviewed by:", ppmp.reviewed_by),
        ("Recommending Approval:", None),
        ("Approved by:", ppmp.approved_by),
    ]
    signed_dates = [ppmp.created_at, ppmp.reviewed_at, None, ppmp.approved_at]

    for i, ((label, person), signed_at) in enumerate(zip(signatories, signed_dates)):
        cell = signatures.cell(i // 2, i % 2)
        cell.width = Twips(8500)
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP
        _margins(cell, left=57, right=57)
        _borders(cell, on=False)

        name = ""
        designation = ""
        if person:
            name = " ".join(filter(None, [getattr(person, "first_name", ""), getattr(person, "last_name", "")]))
            designation = getattr(person, "position", "") or ""

        kw = dict(font=SERIF, size=9, line=11.3)
        _write(cell, label, **kw)
        _write(cell, f"{name} " if name else " ", first=False, align=C, before=22.4,
               underline=bool(name), **kw)
        _write(cell, designation, first=False, align=C, **kw)
        date_text = (
            signed_at.strftime("Date Signed: %B %d, %Y")
            if signed_at else "Date Signed: " + "_" * 25
        )
        _write(cell, date_text, first=False, align=C, before=11.2, after=22.4, **kw)

    # ---- footer: reference (left, italic 8 pt) + "Page X of Y" (right) --
    footer = section.footer.paragraphs[0]
    footer.style = doc.styles["Normal"]
    _para(footer, line=10)
    footer.paragraph_format.tab_stops.add_tab_stop(Pt(815.8), WD_TAB_ALIGNMENT.RIGHT)
    _run(footer, f"{ppmp.ppmp_number or ppmp.pk}\tPage ", size=8, italic=True)
    _field(footer, "PAGE")
    _run(footer, " of ", size=8, italic=True)
    _field(footer, "NUMPAGES")

    output = BytesIO()
    doc.save(output)
    output.seek(0)
    return output