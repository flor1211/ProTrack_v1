import { useMemo, useState } from "react";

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
                item.item_name,
                item.specification,
                item.ppmp_number,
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

        setSelectedPpmp({
            ppmp_key: group.ppmp_key,
            ppmp_id: group.ppmp_id,
            ppmp_number: group.ppmp_number,
        });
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

        if (Number(item.available_quantity || 0) <= 0) {
            return;
        }

        setSelectedItems([
            ...selectedItems,
            {
                ppmp_item_id: item.id,
                ppmp_id: item.ppmp_id,
                ppmp_number: item.ppmp_number,
                item_name: item.item_name,
                specification: item.specification,
                unit: item.unit,
                available_quantity: item.available_quantity,
                quantity: 1,
                unit_cost: item.unit_cost,
            },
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

    const maroon = "#7A1620";

    const cardStyle = {
        backgroundColor: "#FFFFFF",
        borderRadius: "14px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
        border: "1px solid #F0F0F0",
        overflow: "hidden",
    };

    const cardHeaderStyle = {
        padding: "16px 22px",
        borderBottom: "1px solid #F0F0F0",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "12px",
    };

    const cardTitleStyle = {
        margin: 0,
        fontWeight: 700,
        color: maroon,
        fontSize: "16px",
    };

    const statLabelStyle = {
        fontSize: "12px",
        color: "#7A7A7A",
        fontWeight: 500,
        marginBottom: "5px",
    };

    const statValueStyle = {
        fontSize: "17px",
        fontWeight: 700,
        color: "#2B2B2B",
    };

    const scrollPanelStyle = {
        maxHeight: "700px",
        overflowY: "auto",
        paddingRight: "4px",
    };

    const itemCardStyle = (selected, unavailable = false) => ({
        border: selected
            ? `1.5px solid ${maroon}`
            : "1px solid #EDEDED",
        backgroundColor: selected ? "#FCF7F7" : "#FFFFFF",
        borderRadius: "12px",
        padding: "18px",
        marginBottom: "14px",
        opacity: unavailable ? 0.58 : 1,
        transition: "all 0.15s ease",
    });

    return (
        <div>
            <style>{`
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
                .ppmp-select-card:hover {
                    border-color: #B98B90 !important;
                    transform: translateY(-1px);
                }
            `}</style>

            {/* ===================================== */}
            {/* Step introduction */}
            {/* ===================================== */}

            <div
                style={{
                    ...cardStyle,
                    marginBottom: "20px",
                    padding: "18px 20px",
                    backgroundColor: "#FCFAFA",
                    borderColor: "#EFE1E3",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        gap: "12px",
                        alignItems: "flex-start",
                    }}
                >
                    <div
                        style={{
                            width: "34px",
                            height: "34px",
                            borderRadius: "9px",
                            backgroundColor: "#F4E9EA",
                            color: maroon,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                            fontWeight: 800,
                            fontSize: "14px",
                        }}
                    >
                        1
                    </div>

                    <div>
                        <div
                            style={{
                                fontWeight: 700,
                                color: "#2B2B2B",
                                fontSize: "14px",
                                marginBottom: "4px",
                            }}
                        >
                            Select the Procurement Project
                        </div>

                        <div
                            style={{
                                color: "#6F6F6F",
                                fontSize: "13px",
                                lineHeight: 1.5,
                            }}
                        >
                            A Purchase Request is created for one PPMP /
                            procurement project. After selecting a PPMP, only
                            items belonging to that project will be available.
                        </div>
                    </div>
                </div>
            </div>

            <div
                style={{
                    display: "flex",
                    gap: "20px",
                    flexWrap: "wrap",
                    alignItems: "stretch",
                }}
            >
                {/* ===================================== */}
                {/* PPMP Selection */}
                {/* ===================================== */}

                <div
                    style={{
                        flex: "0 0 330px",
                        minWidth: "300px",
                        display: "flex",
                    }}
                >
                    <div
                        style={{
                            ...cardStyle,
                            width: "100%",
                            display: "flex",
                            flexDirection: "column",
                        }}
                    >
                        <div style={cardHeaderStyle}>
                            <div>
                                <h5 style={cardTitleStyle}>
                                    Procurement Projects
                                </h5>
                                <div
                                    style={{
                                        marginTop: "4px",
                                        color: "#8A8A8A",
                                        fontSize: "12px",
                                    }}
                                >
                                    Approved APP PPMPs
                                </div>
                            </div>

                            <span
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    minWidth: "28px",
                                    height: "28px",
                                    padding: "0 8px",
                                    borderRadius: "8px",
                                    backgroundColor: maroon,
                                    color: "#FFFFFF",
                                    fontWeight: 700,
                                    fontSize: "12px",
                                }}
                            >
                                {ppmpGroups.length}
                            </span>
                        </div>

                        <div
                            className="no-scrollbar"
                            style={{
                                padding: "16px",
                                maxHeight: "700px",
                                overflowY: "auto",
                            }}
                        >
                            {ppmpGroups.length === 0 ? (
                                <div
                                    style={{
                                        textAlign: "center",
                                        color: "#9A9A9A",
                                        padding: "50px 10px",
                                        fontSize: "14px",
                                    }}
                                >
                                    No procurement projects are available in
                                    the approved APP.
                                </div>
                            ) : (
                                ppmpGroups.map((group) => {
                                    const isActive =
                                        selectedPpmp &&
                                        selectedPpmp.ppmp_key ===
                                        group.ppmp_key;

                                    const selectedForGroup =
                                        selectedItems.filter(
                                            (item) =>
                                                String(item.ppmp_id) ===
                                                String(group.ppmp_id)
                                        ).length;

                                    const availableForGroup =
                                        group.items.filter(
                                            (item) =>
                                                Number(
                                                    item.available_quantity || 0
                                                ) > 0
                                        ).length;

                                    return (
                                        <button
                                            key={
                                                group.ppmp_id ||
                                                group.ppmp_number
                                            }
                                            type="button"
                                            className="ppmp-select-card"
                                            onClick={() =>
                                                handleSelectPpmp(group)
                                            }
                                            style={{
                                                width: "100%",
                                                textAlign: "left",
                                                borderRadius: "12px",
                                                border: isActive
                                                    ? `1.5px solid ${maroon}`
                                                    : "1px solid #E8E1E2",
                                                backgroundColor: isActive
                                                    ? "#FCF7F7"
                                                    : "#FFFFFF",
                                                padding: "15px",
                                                marginBottom: "10px",
                                                cursor: "pointer",
                                                boxShadow: isActive
                                                    ? "0 3px 10px rgba(122,22,32,0.08)"
                                                    : "none",
                                                transition: "all 0.15s ease",
                                            }}
                                        >
                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "flex-start",
                                                    gap: "10px",
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        width: "30px",
                                                        height: "30px",
                                                        borderRadius: "8px",
                                                        backgroundColor: isActive
                                                            ? maroon
                                                            : "#F4F4F4",
                                                        color: isActive
                                                            ? "#FFFFFF"
                                                            : "#777777",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        fontWeight: 800,
                                                        fontSize: "12px",
                                                        flexShrink: 0,
                                                    }}
                                                >
                                                    P
                                                </div>

                                                <div style={{ minWidth: 0, flex: 1 }}>
                                                    <div
                                                        style={{
                                                            fontSize: "10px",
                                                            fontWeight: 700,
                                                            color: "#8A8A8A",
                                                            textTransform:
                                                                "uppercase",
                                                            letterSpacing:
                                                                "0.5px",
                                                        }}
                                                    >
                                                        PPMP / Procurement
                                                        Project
                                                    </div>

                                                    <div
                                                        style={{
                                                            marginTop: "3px",
                                                            fontSize: "14px",
                                                            fontWeight: 800,
                                                            color: isActive
                                                                ? maroon
                                                                : "#2B2B2B",
                                                            wordBreak:
                                                                "break-word",
                                                        }}
                                                    >
                                                        {group.ppmp_number}
                                                    </div>

                                                    <div
                                                        style={{
                                                            marginTop: "6px",
                                                            display: "flex",
                                                            flexWrap: "wrap",
                                                            gap: "6px",
                                                        }}
                                                    >
                                                        <span
                                                            style={{
                                                                fontSize: "10px",
                                                                padding:
                                                                    "4px 7px",
                                                                borderRadius:
                                                                    "999px",
                                                                backgroundColor:
                                                                    "#F6F6F6",
                                                                color: "#6F6F6F",
                                                                fontWeight: 700,
                                                            }}
                                                        >
                                                            {group.items.length}{" "}
                                                            item
                                                            {group.items.length !==
                                                                1
                                                                ? "s"
                                                                : ""}
                                                        </span>

                                                        <span
                                                            style={{
                                                                fontSize: "10px",
                                                                padding:
                                                                    "4px 7px",
                                                                borderRadius:
                                                                    "999px",
                                                                backgroundColor:
                                                                    "#F6F6F6",
                                                                color: "#6F6F6F",
                                                                fontWeight: 700,
                                                            }}
                                                        >
                                                            {
                                                                availableForGroup
                                                            }{" "}
                                                            available
                                                        </span>

                                                        {selectedForGroup >
                                                            0 && (
                                                                <span
                                                                    style={{
                                                                        fontSize:
                                                                            "10px",
                                                                        padding:
                                                                            "4px 7px",
                                                                        borderRadius:
                                                                            "999px",
                                                                        backgroundColor:
                                                                            "#F4E9EA",
                                                                        color: maroon,
                                                                        fontWeight: 800,
                                                                    }}
                                                                >
                                                                    {
                                                                        selectedForGroup
                                                                    }{" "}
                                                                    selected
                                                                </span>
                                                            )}
                                                    </div>
                                                </div>

                                                {isActive && (
                                                    <div
                                                        style={{
                                                            width: "20px",
                                                            height: "20px",
                                                            borderRadius: "50%",
                                                            backgroundColor:
                                                                maroon,
                                                            color: "#FFFFFF",
                                                            display: "flex",
                                                            alignItems: "center",
                                                            justifyContent:
                                                                "center",
                                                            flexShrink: 0,
                                                        }}
                                                    >
                                                        <svg
                                                            width="11"
                                                            height="11"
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
                                                    </div>
                                                )}
                                            </div>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>

                {/* ===================================== */}
                {/* Items in selected PPMP */}
                {/* ===================================== */}

                <div
                    style={{
                        flex: "1 1 560px",
                        minWidth: "320px",
                        display: "flex",
                    }}
                >
                    <div
                        style={{
                            ...cardStyle,
                            display: "flex",
                            flexDirection: "column",
                            width: "100%",
                        }}
                    >
                        <div style={cardHeaderStyle}>
                            <div>
                                <h5 style={cardTitleStyle}>
                                    Procurement Items
                                </h5>

                                <div
                                    style={{
                                        marginTop: "4px",
                                        color: "#8A8A8A",
                                        fontSize: "12px",
                                    }}
                                >
                                    {activeGroup
                                        ? `Items under ${activeGroup.ppmp_number}`
                                        : "Select a PPMP to view its procurement items"}
                                </div>
                            </div>

                            <span
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    minWidth: "28px",
                                    height: "28px",
                                    padding: "0 8px",
                                    borderRadius: "8px",
                                    backgroundColor: maroon,
                                    color: "#FFFFFF",
                                    fontWeight: 700,
                                    fontSize: "12px",
                                }}
                            >
                                {activeGroup ? activeGroup.items.length : 0}
                            </span>
                        </div>

                        {!activeGroup ? (
                            <div
                                style={{
                                    flex: 1,
                                    minHeight: "420px",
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
                                        width: "54px",
                                        height: "54px",
                                        borderRadius: "14px",
                                        backgroundColor: "#F5F5F5",
                                        color: "#9A9A9A",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontWeight: 800,
                                        fontSize: "20px",
                                        marginBottom: "14px",
                                    }}
                                >
                                    P
                                </div>

                                <div
                                    style={{
                                        fontWeight: 700,
                                        color: "#4A4A4A",
                                        fontSize: "15px",
                                        marginBottom: "6px",
                                    }}
                                >
                                    No PPMP Selected
                                </div>

                                <div
                                    style={{
                                        fontSize: "13px",
                                        color: "#9A9A9A",
                                        maxWidth: "390px",
                                        lineHeight: 1.5,
                                    }}
                                >
                                    Select a procurement project on the left.
                                    Only items belonging to the selected PPMP
                                    can be included in this Purchase Request.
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
                                        backgroundColor: "#FCFAFA",
                                        border: "1px solid #EFE1E3",
                                    }}
                                >
                                    <div>
                                        <div
                                            style={{
                                                fontSize: "10px",
                                                fontWeight: 700,
                                                color: "#8A8A8A",
                                                textTransform: "uppercase",
                                                letterSpacing: "0.45px",
                                            }}
                                        >
                                            Selected Procurement Project
                                        </div>

                                        <div
                                            style={{
                                                marginTop: "3px",
                                                fontSize: "15px",
                                                fontWeight: 800,
                                                color: maroon,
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
                                                fontSize: "10px",
                                                padding: "5px 8px",
                                                borderRadius: "999px",
                                                backgroundColor: "#F4E9EA",
                                                color: maroon,
                                                fontWeight: 800,
                                            }}
                                        >
                                            {selectedCount} selected
                                        </span>

                                        <span
                                            style={{
                                                fontSize: "10px",
                                                padding: "5px 8px",
                                                borderRadius: "999px",
                                                backgroundColor: "#F5F5F5",
                                                color: "#6F6F6F",
                                                fontWeight: 700,
                                            }}
                                        >
                                            {activeAvailableCount} available
                                        </span>
                                    </div>
                                </div>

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
                                            fontSize: "13px",
                                            outline: "none",
                                            backgroundColor: "#FFFFFF",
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
                                        <div
                                            style={{
                                                textAlign: "center",
                                                color: "#9A9A9A",
                                                padding: "50px 10px",
                                                fontSize: "14px",
                                            }}
                                        >
                                            No procurement items found for
                                            this PPMP.
                                        </div>
                                    ) : (
                                        filteredItems.map((item) => {
                                            const selected = isSelected(item.id);

                                            const unavailable =
                                                Number(
                                                    item.available_quantity || 0
                                                ) <= 0;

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
                                                                    fontWeight: 700,
                                                                    fontSize:
                                                                        "15px",
                                                                    color: "#2B2B2B",
                                                                    marginBottom:
                                                                        "4px",
                                                                }}
                                                            >
                                                                {item.product_name}
                                                            </div>

                                                            <div
                                                                style={{
                                                                    fontSize:
                                                                        "13px",
                                                                    color: "#8A8A8A",
                                                                    lineHeight: 1.5,
                                                                }}
                                                            >
                                                                {item.specification ||
                                                                    "-"}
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
                                                                        ? maroon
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
                                                                "1fr 1fr 1fr 1fr 1fr",
                                                            textAlign: "center",
                                                        }}
                                                    >
                                                        <div>
                                                            <div
                                                                style={
                                                                    statLabelStyle
                                                                }
                                                            >
                                                                PPMP Qty
                                                            </div>
                                                            <div
                                                                style={
                                                                    statValueStyle
                                                                }
                                                            >
                                                                {
                                                                    item.ppmp_quantity
                                                                }
                                                            </div>
                                                        </div>

                                                        <div
                                                            style={{
                                                                borderLeft:
                                                                    "1px solid #D8D8D8",
                                                            }}
                                                        >
                                                            <div
                                                                style={
                                                                    statLabelStyle
                                                                }
                                                            >
                                                                Reserved
                                                            </div>
                                                            <div
                                                                style={
                                                                    statValueStyle
                                                                }
                                                            >
                                                                {
                                                                    item.reserved_quantity
                                                                }
                                                            </div>
                                                        </div>

                                                        <div
                                                            style={{
                                                                borderLeft:
                                                                    "1px solid #D8D8D8",
                                                            }}
                                                        >
                                                            <div
                                                                style={
                                                                    statLabelStyle
                                                                }
                                                            >
                                                                Available
                                                            </div>
                                                            <div
                                                                style={{
                                                                    ...statValueStyle,
                                                                    color: unavailable
                                                                        ? "#C0392B"
                                                                        : "#2B2B2B",
                                                                }}
                                                            >
                                                                {
                                                                    item.available_quantity
                                                                }
                                                            </div>
                                                        </div>

                                                        <div
                                                            style={{
                                                                borderLeft:
                                                                    "1px solid #D8D8D8",
                                                            }}
                                                        >
                                                            <div
                                                                style={{
                                                                    ...statLabelStyle,
                                                                    marginBottom:
                                                                        "6px",
                                                                }}
                                                            >
                                                                Unit
                                                            </div>
                                                            <div
                                                                style={{
                                                                    fontWeight: 700,
                                                                    fontSize:
                                                                        "16px",
                                                                    color: "#2B2B2B",
                                                                }}
                                                            >
                                                                {item.unit}
                                                            </div>
                                                        </div>

                                                        <div
                                                            style={{
                                                                borderLeft:
                                                                    "1px solid #D8D8D8",
                                                            }}
                                                        >
                                                            <div
                                                                style={{
                                                                    ...statLabelStyle,
                                                                    marginBottom:
                                                                        "6px",
                                                                }}
                                                            >
                                                                Unit Cost
                                                            </div>
                                                            <div
                                                                style={{
                                                                    fontWeight: 700,
                                                                    fontSize:
                                                                        "16px",
                                                                    color: maroon,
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
                                                                fontSize: "11px",
                                                                fontWeight: 700,
                                                                color: "#C0392B",
                                                            }}
                                                        >
                                                            No available
                                                            quantity remaining
                                                            for this PPMP item.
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

                {/* ===================================== */}
                {/* Selected Items */}
                {/* ===================================== */}

                <div
                    style={{
                        flex: "1 1 100%",
                        display: "flex",
                    }}
                >
                    <div
                        style={{
                            ...cardStyle,
                            display: "flex",
                            flexDirection: "column",
                            width: "100%",
                        }}
                    >
                        <div style={cardHeaderStyle}>
                            <div>
                                <h5 style={cardTitleStyle}>Selected Items</h5>
                                <div
                                    style={{
                                        marginTop: "4px",
                                        color: "#8A8A8A",
                                        fontSize: "12px",
                                    }}
                                >
                                    {selectedPpmp
                                        ? `Items selected from ${selectedPpmp.ppmp_number}`
                                        : "Select a PPMP first"}
                                </div>
                            </div>

                            <span
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    minWidth: "28px",
                                    height: "28px",
                                    padding: "0 8px",
                                    borderRadius: "8px",
                                    backgroundColor: maroon,
                                    color: "#FFFFFF",
                                    fontWeight: 700,
                                    fontSize: "12px",
                                }}
                            >
                                {selectedCount}
                            </span>
                        </div>

                        <div style={{ padding: "20px" }}>
                            {!selectedPpmp || selectedItems.length === 0 ? (
                                <div
                                    style={{
                                        textAlign: "center",
                                        padding: "35px 10px",
                                        color: "#9A9A9A",
                                        fontSize: "14px",
                                    }}
                                >
                                    No selected items.
                                </div>
                            ) : (
                                <>
                                    <div
                                        style={{
                                            padding: "11px 13px",
                                            marginBottom: "14px",
                                            borderRadius: "9px",
                                            backgroundColor: "#F8F1F2",
                                            color: maroon,
                                            fontSize: "12px",
                                            fontWeight: 700,
                                        }}
                                    >
                                        PPMP: {selectedPpmp.ppmp_number}
                                    </div>

                                    <div
                                        className="no-scrollbar"
                                        style={{
                                            ...scrollPanelStyle,
                                            maxHeight: "430px",
                                        }}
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
                                                {item['product_name']}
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
                                                                fontWeight: 700,
                                                                fontSize: "15px",
                                                                color: "#2B2B2B",
                                                                marginBottom:
                                                                    "4px",
                                                            }}
                                                        >
                                                            {item.product_name || "-"}
                                                        </div>

                                                        <div
                                                            style={{
                                                                fontSize: "13px",
                                                                color: "#8A8A8A",
                                                                lineHeight: 1.5,
                                                            }}
                                                        >
                                                            {item.specification ||
                                                                "-"}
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
                                                                maroon,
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
                                                            width="14"
                                                            height="14"
                                                            viewBox="0 0 12 12"
                                                            fill="none"
                                                        >
                                                            <path
                                                                d="M2.5 6.2L4.7 8.5L9.5 3.2"
                                                                stroke="#FFFFFF"
                                                                strokeWidth="1.8"
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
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
                                                        <div
                                                            style={
                                                                statLabelStyle
                                                            }
                                                        >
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
                                                                width: "94px",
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
                                                                        "14px",
                                                                    fontWeight:
                                                                        700,
                                                                    color: "#5A5A5A",
                                                                    cursor:
                                                                        "pointer",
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
                                                                        "13px",
                                                                    color: "#2B2B2B",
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
                                                                        "14px",
                                                                    fontWeight:
                                                                        700,
                                                                    color: "#5A5A5A",
                                                                    cursor:
                                                                        "pointer",
                                                                }}
                                                            >
                                                                +
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <div
                                                            style={
                                                                statLabelStyle
                                                            }
                                                        >
                                                            Unit Cost
                                                        </div>
                                                        <div
                                                            style={{
                                                                fontWeight: 700,
                                                                fontSize: "15px",
                                                                color: "#2B2B2B",
                                                            }}
                                                        >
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
                                                        <div
                                                            style={
                                                                statLabelStyle
                                                            }
                                                        >
                                                            Line Total
                                                        </div>
                                                        <div
                                                            style={{
                                                                fontWeight: 700,
                                                                fontSize: "16px",
                                                                color: "#2B2B2B",
                                                            }}
                                                        >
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
                                                fontSize: "16px",
                                                color: "#2B2B2B",
                                            }}
                                        >
                                            Grand Total
                                        </div>

                                        <div
                                            style={{
                                                fontWeight: 700,
                                                fontSize: "20px",
                                                color: maroon,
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
