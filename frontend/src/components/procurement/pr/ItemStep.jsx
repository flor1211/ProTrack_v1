import { useMemo, useState } from "react";
import BudgetObjectCell from "../BudgetObjectCell";

/* ---------- Design tokens (same type scale as PPMPDetails) ---------- */
const CRIMSON = "var(--pr-brand-primary, #8B0000)";
const SEMANTIC_RED = "#8B0000";
const BODY = "#212529"; // default body / table text
const VALUE = "#000000"; // bold info values
const NAME = "#1F2329"; // titles & item names
const MUTED = "#8A8A8A"; // labels & subtitles
const SECONDARY = "#6B7280"; // secondary / empty-state text
const BORDER = "#E5E1DC";
const PRIMARY_FOREGROUND = "var(--pr-brand-primary-foreground, #FFFFFF)";

const FS_BASE = "1rem"; // values, body, table cells, section titles
const FS_SUBTEXT = "0.88rem"; // subtitles & helper text
const FS_LABEL = "0.875rem"; // uppercase field labels
const FS_BADGE = "0.75rem"; // count badges
const FS_TINY = "11px"; // compact stat labels & chips (same as Item Status tiles)
const FS_META = "12px"; // small detail text

const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const ItemsStep = ({
    availableItems = [],
    selectedItems = [],
    setSelectedItems,
    selectedPpmp = null,
    setSelectedPpmp,
}) => {
    const [search, setSearch] = useState("");

    const normalizedSearch = search.trim().toLowerCase();

    const ppmpGroups = useMemo(() => {
        const groups = new Map();

        availableItems.forEach((item) => {
            const key = item.ppmp_id || item.ppmp_number || `unknown-${item.id}`;

            if (!groups.has(key)) {
                groups.set(key, {
                    ppmp_key: String(key),
                    ppmp_id: item.ppmp_id || null,
                    ppmp_number:
                        item.ppmp_number ||
                        (item.ppmp_id ? `PPMP ${item.ppmp_id}` : "PPMP"),
                    items: [],
                });
            }

            groups.get(key).items.push(item);
        });

        return Array.from(groups.values()).sort((a, b) =>
            String(a.ppmp_number).localeCompare(
                String(b.ppmp_number),
                undefined,
                { numeric: true, sensitivity: "base" }
            )
        );
    }, [availableItems]);

    const activeGroup = useMemo(() => {
        if (!selectedPpmp) {
            return null;
        }

        return (
            ppmpGroups.find(
                (group) =>
                    group.ppmp_key === selectedPpmp.ppmp_key
            ) || null
        );
    }, [ppmpGroups, selectedPpmp]);

    const filteredItems = useMemo(() => {
        if (!activeGroup) {
            return [];
        }

        if (!normalizedSearch) {
            return activeGroup.items;
        }

        return activeGroup.items.filter((item) =>
            [
                item.product_name,
                item.item_name,
                item.specification,
                item.ppmp_number,
                item.budget_object_code,
                item.budget_object_name,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase()
                .includes(normalizedSearch)
        );
    }, [activeGroup, normalizedSearch]);

    const isSelected = (id) =>
        selectedItems.some((item) => item.ppmp_item_id === id);

    const handleSelectPpmp = (group) => {
        const alreadySelected =
            selectedPpmp &&
            selectedPpmp.ppmp_key === group.ppmp_key;

        if (alreadySelected) {
            return;
        }

        if (selectedItems.length > 0) {
            const confirmed = window.confirm(
                "Switching to another PPMP will remove the items currently selected for this Purchase Request. Continue?"
            );

            if (!confirmed) {
                return;
            }

            setSelectedItems([]);
        }

        setSearch("");

        setSelectedPpmp({
            ppmp_key: group.ppmp_key,
            ppmp_id: group.ppmp_id,
            ppmp_number: group.ppmp_number,
        });
    };

    const handlePpmpDropdownChange = (e) => {
        const group = ppmpGroups.find(
            (g) => g.ppmp_key === e.target.value
        );

        if (group) {
            handleSelectPpmp(group);
        }
    };

    const handleToggleItem = (item) => {
        if (!activeGroup) {
            return;
        }

        if (isSelected(item.id)) {
            setSelectedItems(
                selectedItems.filter(
                    (selected) => selected.ppmp_item_id !== item.id
                )
            );
            return;
        }

        if (
            Number(item.available_quantity || 0) <= 0 ||
            item.budget_object_review_required ||
            !item.budget_object_code
        ) {
            return;
        }

        setSelectedItems([
            {
                ppmp_item_id: item.id,
                ppmp_id: item.ppmp_id,
                ppmp_number: item.ppmp_number,
                product_name: item.product_name,
                item_name: item.item_name,
                specification: item.specification,
                budget_object_code: item.budget_object_code,
                budget_object_name: item.budget_object_name,
                budget_object_source: item.budget_object_source,
                budget_object_confidence: item.budget_object_confidence,
                budget_object_reasoning: item.budget_object_reasoning,
                budget_object_review_required: item.budget_object_review_required,
                unit: item.unit,
                available_quantity: item.available_quantity,
                quantity: 1,
                unit_cost: item.unit_cost,
            },
            ...selectedItems,
        ]);
    };

    const updateQuantity = (id, quantity) => {
        const numericQuantity = Number(quantity);

        setSelectedItems(
            selectedItems.map((item) => {
                if (item.ppmp_item_id !== id) {
                    return item;
                }

                return {
                    ...item,
                    quantity: Math.max(
                        1,
                        Math.min(
                            Number.isFinite(numericQuantity)
                                ? numericQuantity
                                : 1,
                            Number(item.available_quantity || 1)
                        )
                    ),
                };
            })
        );
    };

    const removeItem = (id) => {
        setSelectedItems(
            selectedItems.filter(
                (item) => item.ppmp_item_id !== id
            )
        );
    };

    const grandTotal = selectedItems.reduce(
        (sum, item) =>
            sum +
            Number(item.quantity || 0) * Number(item.unit_cost || 0),
        0
    );

    const selectedCount = selectedItems.length;
    const activeAvailableCount = activeGroup
        ? activeGroup.items.filter(
            (item) => Number(item.available_quantity || 0) > 0
        ).length
        : 0;

    const formatCurrency = (amount) =>
        Number(amount || 0).toLocaleString("en-PH", {
            style: "currency",
            currency: "PHP",
        });

    const cardStyle = {
        backgroundColor: "#FFFFFF",
        borderRadius: "14px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
        border: `1px solid ${BORDER}`,
        overflow: "hidden",
    };

    const cardHeaderStyle = {
        padding: "16px 22px",
        borderBottom: `1px solid ${BORDER}`,
        backgroundColor: "#FFFFFF",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "12px",
    };

    // Section title: bold, crimson, 1rem (same as "PPMP Information")
    const cardTitleStyle = {
        margin: 0,
        fontWeight: 700,
        color: CRIMSON,
        fontSize: FS_BASE,
        fontFamily,
    };

    // Subtitle: 0.88rem muted (same as PPMPDetails page subtitle)
    const cardSubtitleStyle = {
        marginTop: "4px",
        color: MUTED,
        fontSize: FS_SUBTEXT,
        fontFamily,
    };

    // Count badge: 0.75rem / 600 (same as PPMP type badge)
    const countBadgeStyle = {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: "28px",
        height: "28px",
        padding: "0 8px",
        borderRadius: "8px",
        backgroundColor: CRIMSON,
        color: "#FFFFFF",
        fontWeight: 600,
        fontSize: FS_BADGE,
        fontFamily,
    };

    // Compact stat label: 11px uppercase bold (same as Item Status tiles)
    const statLabelStyle = {
        fontSize: FS_TINY,
        color: MUTED,
        fontWeight: 700,
        marginBottom: "5px",
        letterSpacing: "0.03em",
        textTransform: "uppercase",
        fontFamily,
    };

    // Stat value: 1rem bold black (same as PPMPDetails info values)
    const statValueStyle = {
        fontSize: FS_BASE,
        fontWeight: 700,
        color: VALUE,
        fontFamily,
    };

    // Chip: 11px / 600 (same as PPMPDetails status badges)
    const chipStyle = {
        fontSize: FS_TINY,
        padding: "5px 8px",
        borderRadius: "999px",
        backgroundColor: "#FFFFFF",
        border: `1px solid ${BORDER}`,
        color: MUTED,
        fontWeight: 600,
        fontFamily,
    };

    const scrollPanelStyle = {
        maxHeight: "640px",
        overflowY: "auto",
        paddingRight: "4px",
    };

    const itemCardStyle = (selected, unavailable = false) => ({
        border: selected
            ? `1.5px solid ${CRIMSON}`
            : "1px solid #EDEDED",
        backgroundColor: "#FFFFFF",
        borderRadius: "12px",
        padding: "18px",
        marginBottom: "14px",
        opacity: unavailable ? 0.58 : 1,
        transition: "all 0.15s ease",
    });

    // Field label: 0.875rem uppercase bold, 0.5px spacing (same as InfoField)
    const filterLabelStyle = {
        display: "block",
        margin: 0,
        fontWeight: 700,
        fontSize: FS_LABEL,
        letterSpacing: "0.5px",
        textTransform: "uppercase",
        color: MUTED,
        whiteSpace: "nowrap",
        fontFamily,
    };

    const selectStyle = {
        height: "40px",
        minWidth: "260px",
        maxWidth: "100%",
        borderRadius: "10px",
        border: `1px solid ${BORDER}`,
        padding: "0 14px",
        color: BODY,
        fontSize: FS_BASE,
        fontWeight: 600,
        backgroundColor: "#FFFFFF",
        outline: "none",
        fontFamily,
    };

    // Empty state: 1rem secondary (same as "No items added.")
    const emptyBlockStyle = {
        textAlign: "center",
        color: SECONDARY,
        padding: "50px 10px",
        fontSize: FS_BASE,
        fontFamily,
    };

    return (
        <div style={{ backgroundColor: "#FFFFFF", color: BODY, fontFamily, fontSize: FS_BASE }}>
            <style>{`
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>

            {/* ===================================== */}
            {/* Select the Procurement Project */}
            {/* ===================================== */}

            <div
                style={{
                    ...cardStyle,
                    marginBottom: "20px",
                    padding: "18px 22px",
                    border: `1px solid ${BORDER}`,
                }}
            >
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: "16px",
                        flexWrap: "wrap",
                    }}
                >
                    <div style={{ flex: 1, minWidth: "240px" }}>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                height: "40px",
                                fontWeight: 700,
                                color: CRIMSON,
                                fontSize: FS_BASE,
                                marginBottom: "2px",
                                fontFamily,
                            }}
                        >
                            Select the Procurement Project
                        </div>

                        <div
                            style={{
                                color: MUTED,
                                fontSize: FS_SUBTEXT,
                                lineHeight: 1.5,
                                fontFamily,
                            }}
                        >
                            A Purchase Request is created for one PPMP /
                            procurement project. After selecting a PPMP, only
                            items belonging to that project will be available.
                        </div>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            flexWrap: "wrap",
                        }}
                    >
                        <label
                            htmlFor="ppmp-select"
                            style={filterLabelStyle}
                        >
                            Procurement Project
                        </label>

                        <select
                            id="ppmp-select"
                            value={selectedPpmp?.ppmp_key || ""}
                            onChange={handlePpmpDropdownChange}
                            disabled={ppmpGroups.length === 0}
                            style={selectStyle}
                        >
                            <option value="" disabled>
                                {ppmpGroups.length === 0
                                    ? "No procurement projects available"
                                    : "Select a PPMP"}
                            </option>

                            {ppmpGroups.map((group) => (
                                <option
                                    key={group.ppmp_key}
                                    value={group.ppmp_key}
                                    style={{ fontWeight: 600, color: BODY, fontFamily }}
                                >
                                    {group.ppmp_number} (
                                    {group.items.length} item
                                    {group.items.length !== 1 ? "s" : ""})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* ===================================== */}
            {/* Procurement Items | Selected Items */}
            {/* ===================================== */}

            <div
                style={{
                    display: "flex",
                    gap: "20px",
                    flexWrap: "wrap",
                    alignItems: "flex-start",
                }}
            >
                {/* ----- Procurement Items (left, 50%) ----- */}

                <div
                    style={{
                        flex: "1 1 0",
                        minWidth: "340px",
                    }}
                >
                    <div style={cardStyle}>
                        <div style={cardHeaderStyle}>
                            <div>
                                <h5 style={cardTitleStyle}>
                                    Procurement Items
                                </h5>

                                <div style={cardSubtitleStyle}>
                                    {activeGroup
                                        ? `Items under ${activeGroup.ppmp_number}`
                                        : "Select a PPMP to view its procurement items"}
                                </div>
                            </div>

                            <span style={countBadgeStyle}>
                                {activeGroup ? activeGroup.items.length : 0}
                            </span>
                        </div>

                        {!activeGroup ? (
                            <div
                                style={{
                                    minHeight: "320px",
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    textAlign: "center",
                                    padding: "40px",
                                }}
                            >
                                <div
                                    style={{
                                        fontWeight: 700,
                                        color: NAME,
                                        fontSize: FS_BASE,
                                        marginBottom: "6px",
                                        fontFamily,
                                    }}
                                >
                                    No PPMP Selected
                                </div>

                                <div
                                    style={{
                                        fontSize: FS_BASE,
                                        color: SECONDARY,
                                        maxWidth: "340px",
                                        lineHeight: 1.5,
                                        fontFamily,
                                    }}
                                >
                                    Choose a procurement project above. Only
                                    items belonging to the selected PPMP can be
                                    included in this Purchase Request.
                                </div>
                            </div>
                        ) : (
                            <div style={{ padding: "20px" }}>
                                {/* Active PPMP summary */}
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        gap: "12px",
                                        flexWrap: "wrap",
                                        marginBottom: "16px",
                                        padding: "13px 15px",
                                        borderRadius: "10px",
                                        backgroundColor: "#FFFFFF",
                                        border: `1px solid ${BORDER}`,
                                    }}
                                >
                                    <div>
                                        <div
                                            style={{
                                                fontSize: FS_LABEL,
                                                fontWeight: 700,
                                                color: MUTED,
                                                textTransform: "uppercase",
                                                letterSpacing: "0.5px",
                                                fontFamily,
                                            }}
                                        >
                                            Selected Procurement Project
                                        </div>

                                        <div
                                            style={{
                                                marginTop: "3px",
                                                fontSize: FS_BASE,
                                                fontWeight: 700,
                                                color: VALUE,
                                                lineHeight: 1.6,
                                                fontFamily,
                                            }}
                                        >
                                            {activeGroup.ppmp_number}
                                        </div>
                                    </div>

                                    <div
                                        style={{
                                            display: "flex",
                                            gap: "6px",
                                            flexWrap: "wrap",
                                        }}
                                    >
                                        <span
                                            style={{
                                                ...chipStyle,
                                                color: CRIMSON,
                                                borderColor: CRIMSON,
                                            }}
                                        >
                                            {selectedCount} selected
                                        </span>

                                        <span style={chipStyle}>
                                            {activeAvailableCount} available
                                        </span>
                                    </div>
                                </div>

                                {/* Search */}
                                <div
                                    style={{
                                        position: "relative",
                                        marginBottom: "16px",
                                    }}
                                >
                                    <svg
                                        width="14"
                                        height="14"
                                        viewBox="0 0 16 16"
                                        fill="none"
                                        style={{
                                            position: "absolute",
                                            left: "13px",
                                            top: "50%",
                                            transform: "translateY(-50%)",
                                        }}
                                    >
                                        <circle
                                            cx="7"
                                            cy="7"
                                            r="5.5"
                                            stroke="#B5B5B5"
                                            strokeWidth="1.5"
                                        />
                                        <path
                                            d="M11 11L14.5 14.5"
                                            stroke="#B5B5B5"
                                            strokeWidth="1.5"
                                            strokeLinecap="round"
                                        />
                                    </svg>

                                    <input
                                        style={{
                                            width: "100%",
                                            boxSizing: "border-box",
                                            border: "1px solid #E3E3E3",
                                            borderRadius: "8px",
                                            padding: "8px 14px 8px 34px",
                                            fontSize: FS_BASE,
                                            color: BODY,
                                            outline: "none",
                                            backgroundColor: "#FFFFFF",
                                            fontFamily,
                                        }}
                                        placeholder="Search item..."
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                    />
                                </div>

                                <div
                                    className="no-scrollbar"
                                    style={scrollPanelStyle}
                                >
                                    {filteredItems.length === 0 ? (
                                        <div style={emptyBlockStyle}>
                                            No procurement items found for
                                            this PPMP.
                                        </div>
                                    ) : (
                                        filteredItems.map((item) => {
                                            const selected = isSelected(item.id);

                                            const unavailable =
                                                Number(
                                                    item.available_quantity || 0
                                                ) <= 0 ||
                                                item.budget_object_review_required ||
                                                !item.budget_object_code;

                                            return (
                                                <div
                                                    key={item.id}
                                                    onClick={() => {
                                                        if (!unavailable) {
                                                            handleToggleItem(
                                                                item
                                                            );
                                                        }
                                                    }}
                                                    style={{
                                                        ...itemCardStyle(
                                                            selected,
                                                            unavailable
                                                        ),
                                                        cursor: unavailable
                                                            ? "not-allowed"
                                                            : "pointer",
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            display: "flex",
                                                            justifyContent:
                                                                "space-between",
                                                            alignItems:
                                                                "flex-start",
                                                            gap: "10px",
                                                        }}
                                                    >
                                                        <div>
                                                            <div
                                                                style={{
                                                                    fontWeight: 600,
                                                                    fontSize:
                                                                        FS_BASE,
                                                                    color: NAME,
                                                                    marginBottom:
                                                                        "4px",
                                                                    fontFamily,
                                                                }}
                                                            >
                                                                {item.product_name}
                                                            </div>

                                                            <div
                                                                style={{
                                                                    fontSize:
                                                                        FS_BASE,
                                                                    color: BODY,
                                                                    lineHeight: 1.4,
                                                                    fontFamily,
                                                                }}
                                                            >
                                                                {item.specification ||
                                                                    "-"}
                                                            </div>
                                                            <div className="mt-2">
                                                                <BudgetObjectCell
                                                                    code={item.budget_object_code}
                                                                    name={item.budget_object_name}
                                                                    source={item.budget_object_source}
                                                                    confidence={item.budget_object_confidence}
                                                                    reasoning={item.budget_object_reasoning}
                                                                    reviewRequired={item.budget_object_review_required || !item.budget_object_code}
                                                                    variant="detailed"
                                                                />
                                                            </div>
                                                        </div>

                                                        <div
                                                            style={{
                                                                width: "20px",
                                                                height: "20px",
                                                                borderRadius: "5px",
                                                                border: selected
                                                                    ? "none"
                                                                    : "1.5px solid #C9C9C9",
                                                                backgroundColor:
                                                                    selected
                                                                        ? CRIMSON
                                                                        : "#FFFFFF",
                                                                flexShrink: 0,
                                                                display: "flex",
                                                                alignItems:
                                                                    "center",
                                                                justifyContent:
                                                                    "center",
                                                            }}
                                                        >
                                                            {selected && (
                                                                <svg
                                                                    width="12"
                                                                    height="12"
                                                                    viewBox="0 0 12 12"
                                                                    fill="none"
                                                                >
                                                                    <path
                                                                        d="M2.5 6.2L4.7 8.5L9.5 3.2"
                                                                        stroke="#FFFFFF"
                                                                        strokeWidth="1.6"
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                    />
                                                                </svg>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <hr
                                                        style={{
                                                            border: "none",
                                                            borderTop:
                                                                "1px solid #F0F0F0",
                                                            margin: "14px 0",
                                                        }}
                                                    />

                                                    <div
                                                        style={{
                                                            display: "grid",
                                                            gridTemplateColumns:
                                                                "1fr 1fr 1fr 1fr 1.5fr",
                                                            textAlign: "center",
                                                        }}
                                                    >
                                                        <div>
                                                            <div style={statLabelStyle}>
                                                                PPMP Qty
                                                            </div>
                                                            <div style={statValueStyle}>
                                                                {item.ppmp_quantity}
                                                            </div>
                                                        </div>

                                                        <div style={{ borderLeft: "1px solid #D8D8D8" }}>
                                                            <div style={statLabelStyle}>
                                                                Reserved
                                                            </div>
                                                            <div style={statValueStyle}>
                                                                {item.reserved_quantity}
                                                            </div>
                                                        </div>

                                                        <div style={{ borderLeft: "1px solid #D8D8D8" }}>
                                                            <div style={statLabelStyle}>
                                                                Available
                                                            </div>
                                                            <div
                                                                style={{
                                                                    ...statValueStyle,
                                                                    color: unavailable
                                                                        ? SEMANTIC_RED
                                                                        : VALUE,
                                                                }}
                                                            >
                                                                {item.available_quantity}
                                                            </div>
                                                        </div>

                                                        <div style={{ borderLeft: "1px solid #D8D8D8" }}>
                                                            <div style={statLabelStyle}>
                                                                Unit
                                                            </div>
                                                            <div style={statValueStyle}>
                                                                {item.unit}
                                                            </div>
                                                        </div>

                                                        <div style={{ borderLeft: "1px solid #D8D8D8" }}>
                                                            <div style={statLabelStyle}>
                                                                Unit Cost
                                                            </div>
                                                            <div
                                                                style={{
                                                                    ...statValueStyle,
                                                                    color: CRIMSON,
                                                                }}
                                                            >
                                                                {formatCurrency(
                                                                    item.unit_cost
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {unavailable && (
                                                        <div
                                                            style={{
                                                                marginTop: "12px",
                                                                fontSize: FS_META,
                                                                fontWeight: 600,
                                                                color: CRIMSON,
                                                                fontFamily,
                                                            }}
                                                        >
                                                            {Number(item.available_quantity || 0) <= 0
                                                                ? "No available quantity remaining for this PPMP item."
                                                                : "A valid Budget Object classification is required before adding this item."}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* ----- Selected Items (right, 50%) ----- */}

                <div
                    style={{
                        flex: "1 1 0",
                        minWidth: "340px",
                    }}
                >
                    <div style={cardStyle}>
                        <div style={cardHeaderStyle}>
                            <div>
                                <h5 style={cardTitleStyle}>Selected Items</h5>
                                <div style={cardSubtitleStyle}>
                                    {selectedPpmp
                                        ? `Items selected from ${selectedPpmp.ppmp_number}`
                                        : "Select a PPMP first"}
                                </div>
                            </div>

                            <span style={countBadgeStyle}>
                                {selectedCount}
                            </span>
                        </div>

                        <div style={{ padding: "20px" }}>
                            {!selectedPpmp || selectedItems.length === 0 ? (
                                <div
                                    style={{
                                        ...emptyBlockStyle,
                                        padding: "80px 10px",
                                    }}
                                >
                                    No selected items.
                                </div>
                            ) : (
                                <>
                                    <div
                                        className="no-scrollbar"
                                        style={scrollPanelStyle}
                                    >
                                        {selectedItems.map((item) => (
                                            <div
                                                key={item.ppmp_item_id}
                                                style={{
                                                    border: "1px solid #EDEDED",
                                                    backgroundColor: "#FFFFFF",
                                                    borderRadius: "12px",
                                                    padding: "16px",
                                                    marginBottom: "12px",
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        justifyContent:
                                                            "space-between",
                                                        alignItems: "flex-start",
                                                        gap: "10px",
                                                    }}
                                                >
                                                    <div>
                                                        <div
                                                            style={{
                                                                fontWeight: 600,
                                                                fontSize: FS_BASE,
                                                                color: NAME,
                                                                marginBottom:
                                                                    "4px",
                                                                fontFamily,
                                                            }}
                                                        >
                                                            {item.product_name ||
                                                                item.item_name ||
                                                                "-"}
                                                        </div>

                                                        <div
                                                            style={{
                                                                fontSize: FS_BASE,
                                                                color: BODY,
                                                                lineHeight: 1.4,
                                                                fontFamily,
                                                            }}
                                                        >
                                                            {item.specification ||
                                                                "-"}
                                                        </div>
                                                        <div className="mt-2">
                                                            <BudgetObjectCell
                                                                code={item.budget_object_code}
                                                                name={item.budget_object_name}
                                                                source={item.budget_object_source}
                                                                confidence={item.budget_object_confidence}
                                                                reasoning={item.budget_object_reasoning}
                                                                reviewRequired={item.budget_object_review_required}
                                                                variant="detailed"
                                                            />
                                                        </div>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeItem(
                                                                item.ppmp_item_id
                                                            )
                                                        }
                                                        title="Remove item"
                                                        style={{
                                                            width: "28px",
                                                            height: "28px",
                                                            borderRadius: "7px",
                                                            border: "none",
                                                            backgroundColor:
                                                                CRIMSON,
                                                            display: "flex",
                                                            alignItems:
                                                                "center",
                                                            justifyContent:
                                                                "center",
                                                            flexShrink: 0,
                                                            cursor: "pointer",
                                                        }}
                                                    >
                                                        <svg
                                                            width="12"
                                                            height="12"
                                                            viewBox="0 0 12 12"
                                                            fill="none"
                                                        >
                                                            <path
                                                                d="M3 3L9 9M9 3L3 9"
                                                                stroke={PRIMARY_FOREGROUND}
                                                                strokeWidth="1.8"
                                                                strokeLinecap="round"
                                                            />
                                                        </svg>
                                                    </button>
                                                </div>

                                                <div
                                                    style={{
                                                        display: "grid",
                                                        gridTemplateColumns:
                                                            "auto 1fr 1fr",
                                                        gap: "16px",
                                                        alignItems: "end",
                                                        marginTop: "18px",
                                                    }}
                                                >
                                                    <div>
                                                        <div style={statLabelStyle}>
                                                            Quantity
                                                        </div>

                                                        <div
                                                            style={{
                                                                display: "flex",
                                                                alignItems:
                                                                    "center",
                                                                border: "1px solid #E3E3E3",
                                                                borderRadius: "7px",
                                                                overflow:
                                                                    "hidden",
                                                                width: "104px",
                                                                backgroundColor:
                                                                    "#FFFFFF",
                                                            }}
                                                        >
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    updateQuantity(
                                                                        item.ppmp_item_id,
                                                                        Number(
                                                                            item.quantity
                                                                        ) - 1
                                                                    )
                                                                }
                                                                style={{
                                                                    border: "none",
                                                                    background:
                                                                        "none",
                                                                    width: "28px",
                                                                    height:
                                                                        "30px",
                                                                    fontSize:
                                                                        FS_BASE,
                                                                    fontWeight:
                                                                        700,
                                                                    color: VALUE,
                                                                    cursor:
                                                                        "pointer",
                                                                    fontFamily,
                                                                }}
                                                            >
                                                                −
                                                            </button>

                                                            <div
                                                                style={{
                                                                    flex: 1,
                                                                    textAlign:
                                                                        "center",
                                                                    fontWeight:
                                                                        700,
                                                                    fontSize:
                                                                        FS_BASE,
                                                                    color: VALUE,
                                                                    borderLeft:
                                                                        "1px solid #E3E3E3",
                                                                    borderRight:
                                                                        "1px solid #E3E3E3",
                                                                    height:
                                                                        "30px",
                                                                    display:
                                                                        "flex",
                                                                    alignItems:
                                                                        "center",
                                                                    justifyContent:
                                                                        "center",
                                                                    fontFamily,
                                                                }}
                                                            >
                                                                {item.quantity}
                                                            </div>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    updateQuantity(
                                                                        item.ppmp_item_id,
                                                                        Number(
                                                                            item.quantity
                                                                        ) + 1
                                                                    )
                                                                }
                                                                style={{
                                                                    border: "none",
                                                                    background:
                                                                        "none",
                                                                    width: "28px",
                                                                    height:
                                                                        "30px",
                                                                    fontSize:
                                                                        FS_BASE,
                                                                    fontWeight:
                                                                        700,
                                                                    color: VALUE,
                                                                    cursor:
                                                                        "pointer",
                                                                    fontFamily,
                                                                }}
                                                            >
                                                                +
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <div style={statLabelStyle}>
                                                            Unit Cost
                                                        </div>
                                                        <div style={statValueStyle}>
                                                            {formatCurrency(
                                                                item.unit_cost
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div
                                                        style={{
                                                            textAlign: "right",
                                                        }}
                                                    >
                                                        <div style={statLabelStyle}>
                                                            Line Total
                                                        </div>
                                                        <div style={statValueStyle}>
                                                            {formatCurrency(
                                                                Number(
                                                                    item.quantity ||
                                                                    0
                                                                ) *
                                                                Number(
                                                                    item.unit_cost ||
                                                                    0
                                                                )
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <hr
                                        style={{
                                            border: "none",
                                            borderTop: "1px solid #F0F0F0",
                                            margin: "20px 0",
                                        }}
                                    />

                                    <div
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            gap: "10px",
                                        }}
                                    >
                                        <div
                                            style={{
                                                fontWeight: 700,
                                                fontSize: FS_BASE,
                                                color: VALUE,
                                                fontFamily,
                                            }}
                                        >
                                            Grand Total
                                        </div>

                                        <div
                                            style={{
                                                fontWeight: 700,
                                                fontSize: FS_BASE,
                                                color: CRIMSON,
                                                fontFamily,
                                            }}
                                        >
                                            {formatCurrency(grandTotal)}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ItemsStep;
