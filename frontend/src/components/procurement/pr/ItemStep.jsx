import { useMemo, useState } from "react";

const ItemsStep = ({
    availableItems = [],
    selectedItems = [],
    setSelectedItems,
}) => {

    const [search, setSearch] = useState("");

    const filteredItems = useMemo(() => {
        return availableItems.filter((item) =>
            item.item_name.toLowerCase().includes(search.toLowerCase())
        );
    }, [availableItems, search]);

    const isSelected = (id) => {
        return selectedItems.some((item) => item.ppmp_item_id === id);
    };

    const handleToggleItem = (item) => {
        if (isSelected(item.id)) {
            setSelectedItems(
                selectedItems.filter((selected) => selected.ppmp_item_id !== item.id)
            );
            return;
        }

        setSelectedItems([
            ...selectedItems,
            {
                ppmp_item_id: item.id,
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
        setSelectedItems(
            selectedItems.map((item) => {
                if (item.ppmp_item_id !== id) return item;
                return {
                    ...item,
                    quantity: Math.max(1, Math.min(quantity, item.available_quantity)),
                };
            })
        );
    };

    const removeItem = (id) => {
        setSelectedItems(selectedItems.filter((item) => item.ppmp_item_id !== id));
    };

    const grandTotal = selectedItems.reduce(
        (sum, item) => sum + item.quantity * item.unit_cost,
        0
    );

    const formatCurrency = (amount) =>
        Number(amount).toLocaleString("en-PH", {
            style: "currency",
            currency: "PHP",
        });

    // shared style tokens (matches Purchase Request Details page)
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
    };

    const cardTitleStyle = {
        margin: 0,
        fontWeight: 700,
        color: maroon,
        fontSize: "16px",
    };

    const statLabelStyle = {
        fontSize: "13px",
        color: "#7A7A7A",
        fontWeight: 500,
        marginBottom: "5px",
    };

    const statValueStyle = {
        fontSize: "18px",
        fontWeight: 700,
        color: "#2B2B2B",
    };

    const scrollPanelStyle = {
        maxHeight: "700px",   // was 620px
        overflowY: "auto",
        paddingRight: "4px",
    };

    const itemCardStyle = (selected) => ({
        border: selected ? `1.5px solid ${maroon}` : "1px solid #EDEDED",
        backgroundColor: "#FFFFFF",
        borderRadius: "12px",
        padding: "18px",   // was 16px
        marginBottom: "16px",   // was 14px
    });

    return (
        <div
            style={{
                display: "flex",
                gap: "20px",
                flexWrap: "wrap",
                alignItems: "stretch",
            }}
        >
            {/* Hide scrollbars but keep scrolling functional */}
            <style>{`
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>

            {/* ===================================== */}
            {/* Available Items — height reference */}
            {/* ===================================== */}

            <div style={{ flex: "1 1 480px", minWidth: "320px", display: "flex" }}>
                <div style={{ ...cardStyle, display: "flex", flexDirection: "column", width: "100%" }}>
                    <div style={cardHeaderStyle}>
                        <h5 style={cardTitleStyle}>Available Procurement Items</h5>
                    </div>

                    <div style={{ padding: "20px" }}>
                        <div style={{ position: "relative", marginBottom: "16px" }}>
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
                                <circle cx="7" cy="7" r="5.5" stroke="#B5B5B5" strokeWidth="1.5" />
                                <path d="M11 11L14.5 14.5" stroke="#B5B5B5" strokeWidth="1.5" strokeLinecap="round" />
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
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="no-scrollbar" style={scrollPanelStyle}>
                            {filteredItems.length === 0 && (
                                <div
                                    style={{
                                        textAlign: "center",
                                        color: "#9A9A9A",
                                        padding: "50px 0",
                                        fontSize: "14px",
                                    }}
                                >
                                    No items found.
                                </div>
                            )}

                            {filteredItems.map((item) => {
                                const selected = isSelected(item.id);

                                return (
                                    <div
                                        key={item.id}
                                        onClick={() => handleToggleItem(item)}
                                        style={{ ...itemCardStyle(selected), cursor: "pointer" }}
                                    >
                                        <div
                                            style={{
                                                display: "flex",
                                                justifyContent: "space-between",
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
                                                        marginBottom: "4px",
                                                    }}
                                                >
                                                    {item.item_name}
                                                </div>

                                                <div
                                                    style={{
                                                        fontSize: "13px",
                                                        color: "#8A8A8A",
                                                        lineHeight: 1.5,
                                                    }}
                                                >
                                                    {item.specification}
                                                </div>
                                            </div>

                                            <div
                                                style={{
                                                    width: "20px",
                                                    height: "20px",
                                                    borderRadius: "5px",
                                                    border: selected ? "none" : "1.5px solid #C9C9C9",
                                                    backgroundColor: selected ? maroon : "#FFFFFF",
                                                    flexShrink: 0,
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                }}
                                            >
                                                {selected && (
                                                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                                        <path d="M2.5 6.2L4.7 8.5L9.5 3.2" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                                                    </svg>
                                                )}
                                            </div>
                                        </div>

                                        <hr style={{ border: "none", borderTop: "1px solid #F0F0F0", margin: "14px 0" }} />

                                        {/* Merged single-line stat row: PPMP Qty, Reserved, Available, Unit, Unit Cost */}
                                        <div
                                            style={{
                                                display: "grid",
                                                gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr",
                                                textAlign: "center",
                                            }}
                                        >
                                            <div>
                                                <div style={statLabelStyle}>PPMP Qty</div>
                                                <div style={statValueStyle}>{item.ppmp_quantity}</div>
                                            </div>

                                            <div style={{ borderLeft: "1px solid #D8D8D8" }}>
                                                <div style={statLabelStyle}>Reserved</div>
                                                <div style={statValueStyle}>{item.reserved_quantity}</div>
                                            </div>

                                            <div style={{ borderLeft: "1px solid #D8D8D8" }}>
                                                <div style={statLabelStyle}>Available</div>
                                                <div style={statValueStyle}>{item.available_quantity}</div>
                                            </div>

                                            <div style={{ borderLeft: "1px solid #D8D8D8" }}>
                                                <div style={statLabelStyle}>Unit</div>
                                                <div style={{ fontWeight: 700, fontSize: "17px", color: "#2B2B2B" }}>
                                                    {item.unit}
                                                </div>
                                            </div>

                                            <div style={{ borderLeft: "1px solid #D8D8D8" }}>
                                                <div style={statLabelStyle}>Unit Cost</div>
                                                <div style={{ fontWeight: 700, fontSize: "17px", color: maroon }}>
                                                    {formatCurrency(item.unit_cost)}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* ===================================== */}
            {/* Selected Items — stretches to match Available Items' height */}
            {/* ===================================== */}

            <div style={{ flex: "1 1 420px", minWidth: "320px", display: "flex" }}>
                <div style={{ ...cardStyle, display: "flex", flexDirection: "column", width: "100%" }}>
                    <div style={cardHeaderStyle}>
                        <h5 style={cardTitleStyle}>Selected Items</h5>

                        <span
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                minWidth: "26px",
                                height: "26px",
                                padding: "0 8px",
                                borderRadius: "7px",
                                backgroundColor: maroon,
                                color: "#FFFFFF",
                                fontWeight: 700,
                                fontSize: "13px",
                            }}
                        >
                            {selectedItems.length}
                        </span>
                    </div>

                    <div style={{ padding: "20px", display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
                        {selectedItems.length === 0 ? (
                            <div
                                style={{
                                    textAlign: "center",
                                    padding: "60px 0",
                                    flex: 1,
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "center",
                                }}
                            >
                                <svg width="46" height="46" viewBox="0 0 24 24" fill="none" style={{ margin: "0 auto" }}>
                                    <path d="M3 3H5L5.4 5M5.4 5H21L18 13H7M5.4 5L7 13M7 13L5.6 15.6C5.2 16.4 5.8 17.3 6.7 17.3H18M9 21C9.6 21 10 20.6 10 20C10 19.4 9.6 19 9 19C8.4 19 8 19.4 8 20C8 20.6 8.4 21 9 21ZM18 21C18.6 21 19 20.6 19 20C19 19.4 18.6 19 18 19C17.4 19 17 19.4 17 20C17 20.6 17.4 21 18 21Z" stroke="#C9C9C9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>

                                <p style={{ color: "#9A9A9A", marginTop: "14px", fontSize: "14px" }}>
                                    No selected items.
                                </p>
                            </div>
                        ) : (
                            <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
                                <div
                                    className="no-scrollbar"
                                    style={{
                                        ...scrollPanelStyle,
                                        flex: "0 1 auto",
                                        minHeight: 0,
                                        overflowY: "auto",
                                    }}
                                >
                                    {selectedItems.map((item) => (
                                        <div key={item.ppmp_item_id} style={itemCardStyle(false)}>
                                            <div
                                                style={{
                                                    display: "flex",
                                                    justifyContent: "space-between",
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
                                                            marginBottom: "4px",
                                                        }}
                                                    >
                                                        {item.item_name}
                                                    </div>

                                                    <div
                                                        style={{
                                                            fontSize: "13px",
                                                            color: "#8A8A8A",
                                                            lineHeight: 1.5,
                                                        }}
                                                    >
                                                        {item.specification}
                                                    </div>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(item.ppmp_item_id)}
                                                    title="Remove item"
                                                    style={{
                                                        width: "28px",
                                                        height: "28px",
                                                        borderRadius: "7px",
                                                        border: "none",
                                                        backgroundColor: maroon,
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        flexShrink: 0,
                                                        cursor: "pointer",
                                                    }}
                                                >
                                                    <svg width="14" height="14" viewBox="0 0 12 12" fill="none">
                                                        <path d="M2.5 6.2L4.7 8.5L9.5 3.2" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                                    </svg>
                                                </button>
                                            </div>

                                            <div
                                                style={{
                                                    display: "grid",
                                                    gridTemplateColumns: "auto 1fr 1fr",
                                                    gap: "16px",
                                                    alignItems: "end",
                                                    marginTop: "18px",
                                                }}
                                            >
                                                <div>
                                                    <div style={statLabelStyle}>Quantity</div>

                                                    <div
                                                        style={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                            border: "1px solid #E3E3E3",
                                                            borderRadius: "7px",
                                                            overflow: "hidden",
                                                            width: "88px",
                                                            backgroundColor: "#FFFFFF",
                                                        }}
                                                    >
                                                        <button
                                                            type="button"
                                                            onClick={() => updateQuantity(item.ppmp_item_id, item.quantity - 1)}
                                                            style={{
                                                                border: "none",
                                                                background: "none",
                                                                width: "26px",
                                                                height: "28px",
                                                                fontSize: "14px",
                                                                fontWeight: 700,
                                                                color: "#5A5A5A",
                                                                cursor: "pointer",
                                                            }}
                                                        >
                                                            −
                                                        </button>

                                                        <div
                                                            style={{
                                                                flex: 1,
                                                                textAlign: "center",
                                                                fontWeight: 700,
                                                                fontSize: "13px",
                                                                color: "#2B2B2B",
                                                                borderLeft: "1px solid #E3E3E3",
                                                                borderRight: "1px solid #E3E3E3",
                                                                height: "28px",
                                                                display: "flex",
                                                                alignItems: "center",
                                                                justifyContent: "center",
                                                            }}
                                                        >
                                                            {item.quantity}
                                                        </div>

                                                        <button
                                                            type="button"
                                                            onClick={() => updateQuantity(item.ppmp_item_id, item.quantity + 1)}
                                                            style={{
                                                                border: "none",
                                                                background: "none",
                                                                width: "26px",
                                                                height: "28px",
                                                                fontSize: "14px",
                                                                fontWeight: 700,
                                                                color: "#5A5A5A",
                                                                cursor: "pointer",
                                                            }}
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                </div>

                                                <div>
                                                    <div style={statLabelStyle}>Unit Cost</div>
                                                    <div style={{ fontWeight: 700, fontSize: "15px", color: "#2B2B2B" }}>
                                                        {formatCurrency(item.unit_cost)}
                                                    </div>
                                                </div>

                                                <div style={{ textAlign: "right" }}>
                                                    <div style={statLabelStyle}>Line Total</div>
                                                    <div style={{ fontWeight: 700, fontSize: "16px", color: "#2B2B2B" }}>
                                                        {formatCurrency(item.quantity * item.unit_cost)}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <hr style={{ border: "none", borderTop: "1px solid #F0F0F0", margin: "20px 0", flexShrink: 0 }} />

                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
                                    <div style={{ fontWeight: 700, fontSize: "16px", color: "#2B2B2B" }}>
                                        Grand Total
                                    </div>

                                    <div style={{ fontWeight: 700, fontSize: "20px", color: maroon }}>
                                        {formatCurrency(grandTotal)}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ItemsStep;