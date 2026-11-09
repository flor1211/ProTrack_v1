import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useAlert } from "../../../contexts/useAlert";

import {
    getDepartments,
    getFiscalYears,
    createDepartmentBudget,
} from "../../../services/planningService";

const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const INK = "#1a1a1a";
const MUTED = "#6b7280";
const BORDER = "#e8e6e1";

const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const styles = {
    overlay: {
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        backgroundColor: "rgba(0,0,0,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily,
    },
    modal: {
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        width: "100%",
        maxWidth: "440px",
        margin: "0 16px",
        padding: "24px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "20px",
    },
    title: {
        margin: 0,
        fontSize: "17px",
        fontWeight: 700,
        color: CRIMSON,
    },
    closeBtn: {
        background: "none",
        border: "none",
        cursor: "pointer",
        color: MUTED,
        padding: "4px",
        borderRadius: "6px",
        display: "flex",
    },
    divider: {
        height: "0.5px",
        backgroundColor: BORDER,
        margin: "0 0 14px",
    },
    field: {
        marginBottom: "14px",
    },
    label: {
        display: "block",
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.05em",
        color: MUTED,
        marginBottom: "6px",
        textTransform: "uppercase",
    },
    input: {
        width: "100%",
        height: "38px",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        padding: "0 10px",
        fontSize: "14px",
        color: INK,
        outline: "none",
        fontFamily,
        boxSizing: "border-box",
    },
    select: {
        width: "100%",
        height: "38px",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        padding: "0 10px",
        fontSize: "14px",
        color: INK,
        outline: "none",
        fontFamily,
        boxSizing: "border-box",
        backgroundColor: "#ffffff",
        cursor: "pointer",
    },
    amountWrap: {
        position: "relative",
    },
    amountPrefix: {
        position: "absolute",
        left: "10px",
        top: "50%",
        transform: "translateY(-50%)",
        fontSize: "14px",
        color: MUTED,
        pointerEvents: "none",
    },
    amountInput: {
        paddingLeft: "26px",
    },
    infoBox: {
        backgroundColor: "#e6f1fb",
        border: "1px solid #b5d4f4",
        borderRadius: "8px",
        padding: "10px 12px",
        fontSize: "12.5px",
        color: "#0c447c",
        lineHeight: 1.5,
    },
    actions: {
        display: "flex",
        gap: "10px",
        justifyContent: "flex-end",
        alignItems: "center",
        marginTop: "18px",
    },
    cancelBtn: {
        minWidth: "110px",
        height: "40px",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        fontSize: "14px",
        fontWeight: 600,
        color: INK,
        cursor: "pointer",
        fontFamily,
        padding: "0 16px",
    },
    createBtn: {
        minWidth: "140px",
        height: "40px",
        borderRadius: "8px",
        border: "none",
        backgroundColor: CRIMSON,
        fontSize: "14px",
        fontWeight: 600,
        color: "var(--brand-primary-foreground)",
        cursor: "pointer",
        fontFamily,
        padding: "0 16px",
    },
};

const HoverButton = ({ style, variant = "outline", children, type = "button", ...props }) => {
    const [hover, setHover] = useState(false);
    const hoverStyle = variant === "solid"
        ? { backgroundColor: hover ? CRIMSON_DARK : style.backgroundColor }
        : { backgroundColor: hover ? "#f4f4f4" : style.backgroundColor, border: style.border };

    return (
        <button
            type={type}
            style={{ ...style, ...hoverStyle }}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            {...props}
        >
            {children}
        </button>
    );
};

const AllocateBudgetModal = ({
    show,
    handleClose,
    refreshData,
}) => {
    const { showAlert } = useAlert();

    const [departments, setDepartments] = useState([]);
    const [fiscalYears, setFiscalYears] = useState([]);

    const [formData, setFormData] = useState({
        department: "",
        fiscal_year: "",
        source_of_funds: "",
        allocated_budget: "",
    });

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (show) {
            fetchData();
        }
    }, [show]);

    const fetchData = async () => {
        try {
            const [departmentResponse, fiscalYearResponse] = await Promise.all([
                getDepartments(),
                getFiscalYears(),
            ]);

            setDepartments(departmentResponse.data.data);
            setFiscalYears(fiscalYearResponse.data.data);

        } catch (error) {
            console.error(error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            await createDepartmentBudget(formData);
            refreshData();
            handleModalClose();
        } catch (error) {
            console.error(error);
            showAlert({
                type: "error",
                message: error?.response?.data?.message || "Unable to allocate budget.",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleModalClose = () => {
        setFormData({
            department: "",
            fiscal_year: "",
            source_of_funds: "",
            allocated_budget: "",
        });

        handleClose();
    };

    if (!show) return null;

    return (

        <div
            style={styles.overlay}
            onClick={(e) => e.target === e.currentTarget && handleModalClose()}
        >

            <div style={styles.modal}>

                <form onSubmit={handleSubmit}>

                    <div style={styles.header}>

                        <h2 style={styles.title}>
                            Allocate Department Budget
                        </h2>

                        <button
                            type="button"
                            style={styles.closeBtn}
                            onClick={handleModalClose}
                        >
                            <X size={18} />
                        </button>

                    </div>

                    <div style={styles.divider} />

                    <div style={styles.field}>

                        <label style={styles.label}>
                            Department
                        </label>

                        <select
                            style={styles.select}
                            name="department"
                            value={formData.department}
                            onChange={handleChange}
                            required
                        >
                            <option value="">
                                Select Department
                            </option>

                            {departments.map((department) => (

                                <option
                                    key={department.id}
                                    value={department.id}
                                >
                                    {department.name}
                                </option>

                            ))}

                        </select>

                    </div>

                    <div style={styles.field}>

                        <label style={styles.label}>
                            Fiscal Year
                        </label>

                        <select
                            style={styles.select}
                            name="fiscal_year"
                            value={formData.fiscal_year}
                            onChange={handleChange}
                            required
                        >
                            <option value="">
                                Select Fiscal Year
                            </option>

                            {fiscalYears.map((year) => (

                                <option
                                    key={year.id}
                                    value={year.id}
                                >
                                    {year.year}
                                </option>

                            ))}

                        </select>

                    </div>

                    <div style={styles.field}>

                        <label style={styles.label}>
                            Source of Funds
                        </label>

                        <input
                            type="text"
                            style={styles.input}
                            name="source_of_funds"
                            value={formData.source_of_funds}
                            onChange={handleChange}
                            placeholder="e.g. General Fund"
                            required
                        />

                    </div>

                    <div style={{ ...styles.field, marginBottom: "16px" }}>

                        <label style={styles.label}>
                            Allocated Budget
                        </label>

                        <div style={styles.amountWrap}>

                            <span style={styles.amountPrefix}>
                                ₱
                            </span>

                            <input
                                type="number"
                                style={{ ...styles.input, ...styles.amountInput }}
                                name="allocated_budget"
                                value={formData.allocated_budget}
                                onChange={handleChange}
                                placeholder="Enter allocated budget"
                                min="0"
                                step="0.01"
                                required
                            />

                        </div>

                    </div>

                    <div style={styles.infoBox}>
                        This allocation establishes the available budget
                        for the selected department, fiscal year, and source
                        of funds. PPMP planned amounts will be deducted from
                        the remaining allocation automatically.
                    </div>

                    <div style={styles.actions}>

                        <HoverButton
                            type="button"
                            style={styles.cancelBtn}
                            variant="outline"
                            onClick={handleModalClose}
                        >
                            Cancel
                        </HoverButton>

                        <HoverButton
                            type="submit"
                            style={{
                                ...styles.createBtn,
                                backgroundColor: loading ? "var(--brand-primary-soft)" : CRIMSON,
                                color: loading ? "var(--text-muted)" : "var(--brand-primary-foreground)",
                                cursor: loading ? "not-allowed" : "pointer",
                            }}
                            variant="solid"
                            disabled={loading}
                        >
                            {
                                loading
                                    ? "Allocating..."
                                    : "Allocate Budget"
                            }
                        </HoverButton>

                    </div>

                </form>

            </div>

        </div>

    );
};

export default AllocateBudgetModal;
