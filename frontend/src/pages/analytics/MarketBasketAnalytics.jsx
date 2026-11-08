import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import ProcurementHeadLayout from "../../layouts/ProcurementHeadLayout";
import { getMarketBasket } from "../../services/analyticsService";
import { getFiscalYears, getDepartments } from "../../services/planningService";

/* ---------- Design tokens (same as RFQDetails) ---------- */
const CRIMSON = "var(--market-basket-primary, #8B0000)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const SOFT = "#F7F5F2";
const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    statCard: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "18px 20px",
        height: "100%",
    },
    statLabel: {
        fontSize: "12px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: CRIMSON,
        textTransform: "uppercase",
        margin: "0 0 10px",
        fontFamily,
    },
    statValue: {
        fontSize: "24px",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.1,
        margin: 0,
        fontFamily,
    },
    primaryBtn: {
        height: "42px",
        borderRadius: "6px",
        border: "none",
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: CRIMSON,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        width: "100%",
        fontFamily,
    },
    label: {
        fontSize: "0.8rem",
        fontWeight: 700,
        letterSpacing: "0.5px",
        textTransform: "uppercase",
        color: MUTED,
        display: "block",
        marginBottom: "6px",
        fontFamily,
    },
    field: {
        width: "100%",
        boxSizing: "border-box",
        height: "42px",
        borderRadius: "6px",
        border: `1px solid ${BORDER}`,
        padding: "0 14px",
        fontSize: "14px",
        color: INK,
        outline: "none",
        backgroundColor: "#ffffff",
        cursor: "pointer",
        fontFamily,
    },
    metricBox: {
        border: `1px solid ${BORDER}`,
        borderRadius: "10px",
        padding: "14px 16px",
        height: "100%",
        fontFamily,
    },
    smallLabel: {
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.5px",
        textTransform: "uppercase",
        color: MUTED,
        display: "block",
        marginBottom: "4px",
        fontFamily,
    },
    note: {
        fontSize: "12.5px",
        color: MUTED,
        lineHeight: 1.5,
        fontFamily,
    },
};

/* ---------- Shared UI pieces ---------- */
const Pill = ({ children, variant = "light" }) => {
    const palette =
        variant === "crimson"
            ? { bg: CRIMSON, color: "var(--market-basket-foreground, #FFFFFF)", border: "none" }
            : { bg: "#F4F2EF", color: INK, border: `1px solid ${BORDER}` };

    return (
        <span
            className="badge rounded-pill px-3 py-2"
            style={{
                backgroundColor: palette.bg,
                color: palette.color,
                border: palette.border,
                fontWeight: 600,
                fontSize: "0.75rem",
                whiteSpace: "nowrap",
            }}
        >
            {children}
        </span>
    );
};

const Arrow = ({ size = "1.1rem" }) => (
    <span style={{ color: CRIMSON, fontWeight: 700, fontSize: size }}>→</span>
);

const Th = ({ children }) => (
    <th
        className="text-uppercase small fw-semibold py-3"
        style={{ backgroundColor: CRIMSON, color: "var(--market-basket-foreground, #FFFFFF)", whiteSpace: "nowrap" }}
    >
        {children}
    </th>
);

/* Bordered section with crimson title + muted subtitle */
const Panel = ({ title, subtitle, children }) => (
    <div className="border rounded mb-4" style={{ backgroundColor: "#ffffff" }}>
        <div className="px-4 pt-3 pb-2">
            <div className="fw-bold" style={{ color: CRIMSON, fontFamily }}>{title}</div>
            {subtitle && (
                <div className="text-muted" style={{ fontSize: "0.82rem", fontFamily }}>
                    {subtitle}
                </div>
            )}
        </div>

        <div className="px-4 pb-3 pt-2">{children}</div>
    </div>
);

const EmptyState = ({ title, text }) => (
    <div className="text-center py-5">
        <div className="fw-bold mb-1" style={{ color: INK, fontFamily }}>{title}</div>
        <div className="text-muted" style={{ fontSize: "0.88rem", fontFamily }}>{text}</div>
    </div>
);

const pct = (value) => `${(Number(value || 0) * 100).toFixed(1)}%`;
const formatCount = (value) => Number(value || 0).toLocaleString();

// User-friendly presets keep statistical thresholds out of the normal workflow.
const ANALYSIS_PRESETS = {
    common: {
        label: "Common purchasing patterns",
        description: "Focus on combinations that appear frequently in PRs.",
        minSupport: 0.2,
        minConfidence: 0.6,
    },
    balanced: {
        label: "Balanced analysis",
        description: "A practical starting point for everyday procurement planning.",
        minSupport: 0.1,
        minConfidence: 0.5,
    },
    explore: {
        label: "Explore more patterns",
        description: "Look for less frequent combinations that may be worth reviewing.",
        minSupport: 0.05,
        minConfidence: 0.3,
    },
};

const MarketBasketAnalytics = () => {
    const location = useLocation();
    const isProcurementHead = location.pathname.startsWith("/head/");
    const isTenantProcurementPortal = isProcurementHead || location.pathname.startsWith("/staff/");

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [fiscalYear, setFiscalYear] = useState("");
    const [departmentId, setDepartmentId] = useState("");

    const [fiscalYears, setFiscalYears] = useState([]);
    const [departments, setDepartments] = useState([]);

    const [analysisPreset, setAnalysisPreset] = useState("balanced");

    const [appliedFilters, setAppliedFilters] = useState({
        fiscalYear: "",
        departmentId: "",
        analysisPreset: "balanced",
        minSupport: ANALYSIS_PRESETS.balanced.minSupport,
        minConfidence: ANALYSIS_PRESETS.balanced.minConfidence,
    });

    const fetchMarketBasket = async () => {
        try {
            setLoading(true);
            setError("");

            const selectedPreset = ANALYSIS_PRESETS[analysisPreset] || ANALYSIS_PRESETS.balanced;
            const params = {
                min_support: selectedPreset.minSupport,
                min_confidence: selectedPreset.minConfidence,
            };

            if (fiscalYear) {
                params.fiscal_year = fiscalYear;
            }

            if (departmentId) {
                params.department_id = departmentId;
            }

            const response = await getMarketBasket(params);
            setAppliedFilters({
                fiscalYear,
                departmentId,
                analysisPreset,
                minSupport: selectedPreset.minSupport,
                minConfidence: selectedPreset.minConfidence,
            });

            setData(response.data);
        } catch (err) {
            console.error(" analytics error: ", err);
            setError(
                err.response?.data?.message || "Failed to load Analytics"
            )
        } finally {
            setLoading(false);
        }
    }

    const loadFilterData = async () => {
        try {
            const [fiscalYearResponse, departmentResponse] = await Promise.all([
                getFiscalYears(),
                getDepartments(),
            ]);

            setFiscalYears(fiscalYearResponse.data.data || []);
            setDepartments(departmentResponse.data.data || []);
        } catch (err) {
            console.error("Failed to load analytics filters: ", err);
        }
    }

    useEffect(() => {
        fetchMarketBasket();
        loadFilterData();
    }, []);

    const PageHeading = () => (
        <>
            <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                Market Basket Analysis
            </h4>

            <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                Analyze procurement items that are frequently purchased together.
            </p>
        </>
    );

    if (loading && !data) {
        return (
            <ProcurementHeadLayout>
                <div
                    style={{
                        display: "contents",
                        "--market-basket-primary": isTenantProcurementPortal ? "var(--brand-primary)" : "#8B0000",
                        "--market-basket-foreground": isTenantProcurementPortal ? "var(--brand-primary-foreground)" : "#FFFFFF",
                    }}
                >

                <div className="container-fluid">

                    {/* Header */}
                    <div className="mb-4">
                        <PageHeading />
                    </div>

                    <div className="text-center">

                        <div
                            className="spinner-border mb-3"
                            style={{ color: CRIMSON }}
                            role="status"
                        />

                        <p className="text-muted mb-0" style={{ fontFamily }}>
                            Analyzing procurement patterns...
                        </p>

                    </div>

                </div>
                </div>
            </ProcurementHeadLayout>
        );
    }

    const getProcurementInsight = (rule) => {
        if (!rule) return null;

        const antecedent = rule.antecedent.join(", ");
        const consequent = rule.consequent.join(", ");

        const confidence = rule.confidence;
        const lift = rule.lift;
        const support = rule.support;

        if (lift >= 1.5 && confidence >= 0.8 && support >= 0.2) {
            return {
                type: "strong",
                title: "Strong Procurement Association",
                description: `${antecedent} and ${consequent} show a strong and reliable purchasing relationship within the analyzed procurement transactions.`,
                recommendation: "Consider coordinated procurement planning for these related items.",
                action: "Consider coordinated procurement planning."
            };
        }

        if (lift > 1 && confidence >= 0.6) {
            return {
                type: "positive",
                title: "Positive Procurement Association",
                description: `${antecedent} and ${consequent} occur together more often than would be expected if their requests were independent.`,
                recommendation: "Review whether these items can be considered together during procurement planning.",
                action: "Review for coordinated planning."
            };
        }

        if (lift > 1) {
            return {
                type: "potential",
                title: "Potential Procurement Association",
                description: `${antecedent} and ${consequent} appeared together in ${formatCount(Math.round(support * (data?.transaction_count || 0)))} of the analyzed Purchase Requests. Requests containing ${antecedent} also contained ${consequent} in ${(confidence * 100).toFixed(1)}% of cases.`,
                recommendation: "This pattern may be worth monitoring, but it should not be treated as a requirement to purchase the items together.",
                action: "Monitor this purchasing pattern"
            };
        }

        return {
            type: "weak",
            title: "Weak Procurement Association",
            description: `${antecedent} and ${consequent} do not demonstrate a meaningful positive purchasing relationship in the analyzed transactions.`,
            recommendation: "Avoid assuming that these items need to be planned or purchased together.",
            action: "Monitor only"
        };
    };

    const getRuleRecommendation = (rule) => {
        const confidence = rule.confidence;
        const lift = rule.lift;
        const support = rule.support;

        if (lift >= 1.5 && confidence >= 0.8 && support >= 0.2) {
            return {
                label: "Consider coordinated planning",
                text: "These items show a strong and sufficiently frequent purchasing relationship."
            };
        }

        if (lift > 1 && confidence >= 0.6) {
            return {
                label: "Review for coordinated planning",
                text: "These items show a positive purchasing relationship that may be useful during procurement planning."
            };
        }

        if (lift > 1) {
            return {
                label: "Monitor procurement pattern",
                text: "The items show a positive association, but more transactions may be needed before coordinated planning is recommended."
            };
        }

        return {
            label: "No coordinated action recommended",
            text: "The available data does not indicate a meaningful positive purchasing relationship."
        };
    };

    const getRuleExplanation = (rule) => {
        const confidence = rule.confidence;
        const lift = rule.lift;
        const support = rule.support;

        if (lift >= 1.5 && confidence >= 0.8 && support >= 0.2) {
            return "This relationship appears frequently enough in the analyzed transactions and shows a strong association between the items.";
        }

        if (lift > 1 && confidence >= 0.6) {
            return "These items show a positive purchasing relationship that may be useful when reviewing future procurement requirements.";
        }

        if (lift > 1) {
            return "The items show a positive association, but additional procurement transactions may be needed to establish a more consistent pattern.";
        }

        return "The available procurement data does not indicate a meaningful positive relationship between these items.";
    };

    const strongestRule = data?.summary?.strongest_rule ?? null;
    const procurementInsight = strongestRule
        ? getProcurementInsight(strongestRule)
        : null;

    const topRules = data?.association_rules?.slice(0, 3) || [];

    return (
        <ProcurementHeadLayout>
            <div
                style={{
                    display: "contents",
                    "--market-basket-primary": isTenantProcurementPortal ? "var(--brand-primary)" : "#8B0000",
                    "--market-basket-foreground": isTenantProcurementPortal ? "var(--brand-primary-foreground)" : "#FFFFFF",
                }}
            >
            <div className="container-fluid">

                {/* Header */}
                <div className="mb-4">

                    <PageHeading />

                    <div className="d-flex flex-wrap align-items-center gap-2 mt-3">

                        <span
                            className="text-uppercase small fw-bold"
                            style={{ letterSpacing: "0.5px", color: MUTED }}
                        >
                            Current Analysis:
                        </span>

                        {appliedFilters.fiscalYear ? (
                            <Pill>
                                Fiscal Year:{" "}
                                {
                                    fiscalYears.find(
                                        (year) =>
                                            String(year.year) ===
                                            String(appliedFilters.fiscalYear)
                                    )?.year
                                }
                            </Pill>
                        ) : (
                            <Pill>All Fiscal Years</Pill>
                        )}

                        {appliedFilters.departmentId ? (
                            <Pill>
                                Department:{" "}
                                {
                                    departments.find(
                                        (department) =>
                                            department.id ===
                                            appliedFilters.departmentId
                                    )?.name
                                }
                            </Pill>
                        ) : (
                            <Pill>All Departments</Pill>
                        )}

                        <Pill variant="crimson">
                            {ANALYSIS_PRESETS[appliedFilters.analysisPreset]?.label || "Balanced analysis"}
                        </Pill>

                    </div>

                </div>

                {error && (
                    <div
                        className="alert d-flex justify-content-between align-items-center mb-4"
                        style={{
                            backgroundColor: "#FCE6E6",
                            border: "1px solid #F1C8C8",
                            color: "#A42B2B",
                            fontFamily,
                        }}
                    >

                        <div>
                            <strong>Unable to load analytics.</strong>
                            <div>{error}</div>
                        </div>

                        <button
                            type="button"
                            className="btn btn-sm"
                            onClick={fetchMarketBasket}
                            style={{
                                border: "1px solid #A42B2B",
                                color: "#A42B2B",
                                borderRadius: "6px",
                                fontWeight: 600,
                            }}
                        >
                            Retry
                        </button>

                    </div>
                )}

                {/* Filters and guided analysis preset */}
                <div className="border rounded mb-4 px-4 py-3" style={{ backgroundColor: "#ffffff" }}>
                    <div className="mb-3">
                        <div className="fw-bold mb-1" style={{ color: INK, fontFamily }}>
                            Choose an analysis approach
                        </div>
                        <div className="text-muted" style={{ fontSize: "0.85rem", fontFamily }}>
                            ProTrack selects the analysis settings for you. You do not need to configure statistical thresholds.
                        </div>
                    </div>

                    <div className="row g-3 mb-4">
                        {Object.entries(ANALYSIS_PRESETS).map(([key, preset]) => {
                            const selected = analysisPreset === key;
                            return (
                                <div className="col-lg-4 col-md-6" key={key}>
                                    <button
                                        type="button"
                                        onClick={() => setAnalysisPreset(key)}
                                        aria-pressed={selected}
                                        className="w-100 h-100 text-start"
                                        style={{
                                            border: selected ? `2px solid ${CRIMSON}` : `1px solid ${BORDER}`,
                                            borderRadius: "10px",
                                            padding: "14px 16px",
                                            backgroundColor: selected ? "#FFF7F7" : "#FFFFFF",
                                            color: INK,
                                            cursor: "pointer",
                                            fontFamily,
                                        }}
                                    >
                                        <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                                            <span className="fw-bold" style={{ fontSize: "0.92rem" }}>
                                                {preset.label}
                                            </span>
                                            {selected && <Pill variant="crimson">Selected</Pill>}
                                        </div>
                                        <div style={{ fontSize: "0.82rem", color: MUTED, lineHeight: 1.5 }}>
                                            {preset.description}
                                        </div>
                                    </button>
                                </div>
                            );
                        })}
                    </div>

                    <div className="row g-3 align-items-end">
                        {/* Fiscal Year */}
                        <div className="col-lg-4 col-md-6">
                            <label style={styles.label}>Fiscal Year</label>
                            <select
                                style={styles.field}
                                value={fiscalYear}
                                onChange={(e) => setFiscalYear(e.target.value)}
                            >
                                <option value="">All Fiscal Years</option>
                                {fiscalYears.map((year) => (
                                    <option key={year.year} value={year.year}>
                                        {year.year}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Department */}
                        <div className="col-lg-4 col-md-6">
                            <label style={styles.label}>Department</label>
                            <select
                                style={styles.field}
                                value={departmentId}
                                onChange={(e) => setDepartmentId(e.target.value)}
                            >
                                <option value="">All Departments</option>
                                {departments.map((department) => (
                                    <option key={department.id} value={department.id}>
                                        {department.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Analyze */}
                        <div className="col-lg-4 col-md-12">
                            <button
                                type="button"
                                style={{ ...styles.primaryBtn, opacity: loading ? 0.65 : 1 }}
                                onClick={fetchMarketBasket}
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span
                                            className="spinner-border spinner-border-sm"
                                            style={{ width: "14px", height: "14px" }}
                                        />
                                        Analyzing...
                                    </>
                                ) : (
                                    "Analyze"
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {data && data.transaction_count === 0 && (
                    <div
                        className="mb-4"
                        style={{
                            padding: "12px 16px",
                            borderRadius: "10px",
                            backgroundColor: "#FFF3CD",
                            color: "#8A6D00",
                            fontFamily,
                        }}
                    >
                        <div className="fw-bold" style={{ fontSize: "0.92rem" }}>
                            No Procurement Transactions Found
                        </div>

                        <div style={{ fontSize: "0.85rem", marginTop: "2px", lineHeight: 1.5 }}>
                            No Purchase Requests match the selected Fiscal Year and
                            Department filters. Try selecting different filters.
                        </div>
                    </div>
                )}

                {/* Summary Cards */}
                <div className="row g-3 mb-4">

                    <div className="col-md-3">
                        <div style={styles.statCard}>
                            <p style={styles.statLabel}>Transactions</p>
                            <p style={styles.statValue}>
                                {data?.transaction_count ?? 0}
                            </p>
                        </div>
                    </div>

                    <div className="col-md-3">
                        <div style={styles.statCard}>
                            <p style={styles.statLabel}>Unique Items</p>
                            <p style={styles.statValue}>
                                {data?.summary?.unique_items ?? 0}
                            </p>
                        </div>
                    </div>

                    <div className="col-md-3">
                        <div style={styles.statCard}>
                            <p style={styles.statLabel}>Frequent Patterns</p>
                            <p style={styles.statValue}>
                                {data?.summary?.frequent_itemsets ?? 0}
                            </p>
                        </div>
                    </div>

                    <div className="col-md-3">
                        <div style={styles.statCard}>
                            <p style={styles.statLabel}>Association Rules</p>
                            <p style={styles.statValue}>
                                {data?.summary?.association_rules ?? 0}
                            </p>
                        </div>
                    </div>

                </div>

                {/* Strongest Association */}
                <Panel
                    title="Top Procurement Association"
                    subtitle="An item relationship identified from the selected procurement transactions."
                >

                    <div className="py-3">

                        {data?.summary?.strongest_rule ? (

                            <div className="text-center">

                                {/* Association */}
                                <div className="d-flex justify-content-center align-items-center gap-3 mb-4 flex-wrap">

                                    <Pill>
                                        {data.summary.strongest_rule.antecedent.join(", ")}
                                    </Pill>

                                    <Arrow size="1.4rem" />

                                    <Pill variant="crimson">
                                        {data.summary.strongest_rule.consequent.join(", ")}
                                    </Pill>

                                </div>

                                {/* Plain-language interpretation first */}
                                <div className="mx-auto" style={{ maxWidth: "820px" }}>
                                    <div className="row g-3 text-start">
                                        <div className="col-md-6">
                                            <div style={styles.metricBox}>
                                                <span style={styles.smallLabel}>How often do both items appear?</span>
                                                <div className="fw-bold" style={{ fontSize: "24px", color: INK }}>
                                                    {pct(data.summary.strongest_rule.support)}
                                                </div>
                                                <small style={styles.note}>
                                                    Approximately {formatCount(Math.round(data.summary.strongest_rule.support * (data.transaction_count || 0)))} of {formatCount(data.transaction_count)} analyzed Purchase Requests included both items.
                                                </small>
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div style={styles.metricBox}>
                                                <span style={styles.smallLabel}>When the first item is requested</span>
                                                <div className="fw-bold" style={{ fontSize: "24px", color: INK }}>
                                                    {pct(data.summary.strongest_rule.confidence)}
                                                </div>
                                                <small style={styles.note}>
                                                    Of requests containing {data.summary.strongest_rule.antecedent.join(", ")}, this percentage also included {data.summary.strongest_rule.consequent.join(", ")}.
                                                </small>
                                            </div>
                                        </div>
                                    </div>
                                    <p className="mt-3 mb-0" style={{ fontSize: "0.88rem", color: "#374151", fontFamily }}>
                                        This is an observed relationship in historical requests. It does not mean that one item causes the other to be requested.
                                    </p>
                                    <details className="mt-3 text-start">
                                        <summary style={{ cursor: "pointer", color: CRIMSON, fontWeight: 600 }}>
                                            View statistical details
                                        </summary>
                                        <div className="row g-3 mt-1">
                                            <div className="col-md-4">
                                                <div style={styles.metricBox}>
                                                    <span style={styles.smallLabel}>Support</span>
                                                    <strong style={{ fontSize: "20px" }}>{pct(data.summary.strongest_rule.support)}</strong>
                                                    <div style={styles.note}>Share of all requests containing both items.</div>
                                                </div>
                                            </div>
                                            <div className="col-md-4">
                                                <div style={styles.metricBox}>
                                                    <span style={styles.smallLabel}>Confidence</span>
                                                    <strong style={{ fontSize: "20px" }}>{pct(data.summary.strongest_rule.confidence)}</strong>
                                                    <div style={styles.note}>Share of requests with the first item that also contain the second.</div>
                                                </div>
                                            </div>
                                            <div className="col-md-4">
                                                <div style={styles.metricBox}>
                                                    <span style={styles.smallLabel}>Lift</span>
                                                    <strong style={{ fontSize: "20px", color: CRIMSON }}>{Number(data.summary.strongest_rule.lift || 0).toFixed(2)}</strong>
                                                    <div style={styles.note}>Values above 1 indicate a positive association.</div>
                                                </div>
                                            </div>
                                        </div>
                                    </details>
                                </div>
                            </div>

                        ) : (

                            <EmptyState
                                title="No analysis available"
                                text="Run the analysis to see procurement associations."
                            />

                        )}

                    </div>

                </Panel>

                {/* Procurement Insights */}
                {procurementInsight && (
                    <Panel
                        title="Procurement Insights"
                        subtitle="Decision-support interpretation based on the strongest association rule."
                    >

                        <div className="d-flex align-items-start gap-3 py-2">

                            <div
                                className="rounded-circle d-flex align-items-center justify-content-center"
                                style={{
                                    width: "42px",
                                    height: "42px",
                                    flexShrink: 0,
                                    backgroundColor: "#F8E9E9",
                                    color: CRIMSON,
                                }}
                            >
                                <i className="bi bi-lightbulb-fill"></i>
                            </div>

                            <div style={{ fontFamily }}>

                                <div className="fw-bold mb-1" style={{ fontSize: "1rem", color: INK }}>
                                    {procurementInsight.title}
                                </div>

                                <p className="mb-3" style={{ fontSize: "0.88rem", color: "#374151", lineHeight: 1.6 }}>
                                    {procurementInsight.description}
                                </p>

                                <div
                                    style={{
                                        backgroundColor: SOFT,
                                        borderRadius: "10px",
                                        padding: "12px 14px",
                                    }}
                                >
                                    <span style={styles.smallLabel}>Recommendation</span>

                                    <span className="fw-bold" style={{ fontSize: "0.9rem", color: INK }}>
                                        {procurementInsight.recommendation}
                                    </span>
                                </div>

                                <div className="mt-3">
                                    <span style={styles.smallLabel}>Suggested Action</span>

                                    <Pill variant="crimson">
                                        {procurementInsight.action}
                                    </Pill>
                                </div>



                            </div>

                        </div>

                    </Panel>
                )}

                {/* Top Procurement Associations */}
                {topRules.length > 0 && (
                    <Panel
                        title="Top Procurement Associations"
                        subtitle="Highest-ranked item relationships identified from the selected procurement transactions."
                    >

                        <div className="row g-3 pb-2">

                            {topRules.map((rule, index) => {

                                const recommendation = getRuleRecommendation(rule);
                                const explanation = getRuleExplanation(rule);

                                return (
                                    <div
                                        className="col-lg-4 col-md-6"
                                        key={index}
                                    >

                                        <div style={styles.statCard}>

                                            <div className="d-flex justify-content-between align-items-center mb-3">
                                                <Pill>#{index + 1}</Pill>

                                                <Pill variant="crimson">
                                                    {rule.lift > 1 ? "Positive relationship" : rule.lift === 1 ? "No added association" : "Negative relationship"}
                                                </Pill>
                                            </div>

                                            <div className="d-flex align-items-center flex-wrap gap-2 mb-3">
                                                {rule.antecedent.map((item) => (
                                                    <Pill key={item}>{item}</Pill>
                                                ))}

                                                <Arrow />

                                                {rule.consequent.map((item) => (
                                                    <Pill key={item} variant="crimson">{item}</Pill>
                                                ))}
                                            </div>

                                            <p className="mb-2" style={{ fontSize: "0.85rem", color: INK, lineHeight: 1.55 }}>
                                                Both items appeared in approximately {formatCount(Math.round(rule.support * (data?.transaction_count || 0)))} of {formatCount(data?.transaction_count)} analyzed Purchase Requests. When the first item was requested, the second appeared in {pct(rule.confidence)} of those requests.
                                            </p>
                                            <details className="mt-2">
                                                <summary style={{ cursor: "pointer", color: CRIMSON, fontSize: "0.82rem", fontWeight: 600 }}>View statistical details</summary>
                                                <div className="d-flex flex-wrap gap-3 mt-2" style={{ fontSize: "0.82rem" }}>
                                                    <span>Support: <strong>{pct(rule.support)}</strong></span>
                                                    <span>Confidence: <strong>{pct(rule.confidence)}</strong></span>
                                                    <span>Lift: <strong>{Number(rule.lift || 0).toFixed(2)}</strong></span>
                                                </div>
                                            </details>

                                            <div
                                                className="mt-3"
                                                style={{
                                                    backgroundColor: SOFT,
                                                    borderRadius: "10px",
                                                    padding: "12px 14px",
                                                }}
                                            >
                                                <span style={styles.smallLabel}>
                                                    Procurement Recommendation
                                                </span>

                                                <strong className="d-block mb-1" style={{ fontSize: "0.9rem" }}>
                                                    {recommendation.label}
                                                </strong>

                                                <small style={styles.note}>
                                                    {recommendation.text}
                                                </small>
                                            </div>

                                            <div className="mt-3">
                                                <span style={styles.smallLabel}>Why This Matters</span>

                                                <small style={styles.note}>
                                                    {explanation}
                                                </small>
                                            </div>

                                        </div>

                                    </div>
                                )

                            })}

                        </div>

                    </Panel>
                )}

                {/* Association Rules */}
                <Panel
                    title="Association Rules"
                    subtitle="Directional relationships identified from procurement transactions"
                >

                    <details>
                        <summary className="mb-3" style={{ cursor: "pointer", color: CRIMSON, fontWeight: 600 }}>
                            View technical association rules and statistical measurements
                        </summary>
                        <div className="d-flex flex-wrap gap-2 mb-3">
                            <Pill>Lift &gt; 1 = Positive Association</Pill>
                            <Pill>Higher Lift = Stronger Association</Pill>
                        </div>
                        <div className="table-responsive border rounded">

                            <table className="table align-middle mb-0">

                                <thead>
                                    <tr style={{ backgroundColor: CRIMSON }}>
                                        <Th>Antecedent</Th>
                                        <Th>Consequent</Th>
                                        <Th>Share of Requests</Th>
                                        <Th>Confidence</Th>
                                        <Th>Lift</Th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {data?.association_rules?.length > 0 ? (

                                        data.association_rules.map((rule, index) => (

                                            <tr key={index}>
                                                <td>
                                                    <div className="d-flex flex-wrap gap-1">
                                                        {rule.antecedent.map((item) => (
                                                            <Pill key={item}>{item}</Pill>
                                                        ))}
                                                    </div>
                                                </td>

                                                <td>
                                                    <div className="d-flex align-items-center gap-2">

                                                        <Arrow />

                                                        <div className="d-flex flex-wrap gap-1">
                                                            {rule.consequent.map((item) => (
                                                                <Pill key={item} variant="crimson">{item}</Pill>
                                                            ))}
                                                        </div>

                                                    </div>
                                                </td>

                                                <td className="fw-semibold">
                                                    {pct(rule.support)}
                                                </td>

                                                <td className="fw-semibold">
                                                    {pct(rule.confidence)}
                                                </td>

                                                <td>
                                                    <Pill variant="crimson">
                                                        {rule.lift.toFixed(2)}
                                                    </Pill>
                                                </td>
                                            </tr>

                                        ))

                                    ) : (

                                        <tr>
                                            <td colSpan="5">
                                                <EmptyState
                                                    title="No Association Rules Found"
                                                    text="There are not enough procurement transactions matching the selected filters to generate association rules."
                                                />
                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>
                    </details>

                </Panel>

                {/* Frequent Itemsets */}
                <Panel
                    title="Frequently Requested Items and Combinations"
                    subtitle="Items and combinations that appeared repeatedly in the analyzed Purchase Requests."
                >

                    <div className="mb-3" style={styles.note}>
                        The percentage shows how many analyzed Purchase Requests included each item or combination.
                    </div>
                    <div className="table-responsive border rounded">

                        <table className="table align-middle mb-0">

                            <thead>
                                <tr style={{ backgroundColor: CRIMSON }}>
                                    <Th>Items</Th>
                                    <Th>Share of Requests</Th>
                                </tr>
                            </thead>

                            <tbody>

                                {data?.frequent_itemsets?.length > 0 ? (

                                    data.frequent_itemsets.map((itemset, index) => (

                                        <tr key={index}>

                                            <td className="fw-semibold">
                                                {itemset.items.join(", ")}
                                            </td>

                                            <td className="fw-semibold">
                                                {pct(itemset.support)}
                                            </td>

                                        </tr>

                                    ))

                                ) : (

                                    <tr>
                                        <td colSpan="2">
                                            <EmptyState
                                                title="No Frequent Itemsets Found"
                                                text="Try selecting a different analysis approach or adjusting the fiscal year and department filters."
                                            />
                                        </td>
                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                </Panel>

            </div>
            </div>
        </ProcurementHeadLayout>
    );
};

export default MarketBasketAnalytics;
