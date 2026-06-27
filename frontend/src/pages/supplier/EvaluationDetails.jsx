import { useNavigate } from "react-router-dom";
import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";
import { ArrowLeft } from "lucide-react";

const metrics = [
    { label: "Delivery Timeliness", value: 95 },
    { label: "Quality of Goods", value: 97 },
    { label: "Document Compliance", value: 98 },
    { label: "Responsiveness", value: 94 },
];

const EvaluationDetails = () => {
    const navigate = useNavigate();
    const overallScore = 85;

    return (
        <SupplierLayout>
            <div className="ed-page">

                {/* Header with back button */}
                <div className="ed-page-header">
                    <button
                        type="button"
                        className="ed-back-btn"
                        aria-label="Go back"
                        onClick={() => navigate(-1)}
                    >
                        <ArrowLeft size={18} />
                    </button>
                    <PageHeader
                        title="Evaluation Details"
                        subtitle="Review performance metrics and procurement officer feedback for contract PO-2024-014."
                    />
                </div>

                {/* Score card — negative margin pulls it up closer to title only */}
                <div className="ed-score-card" style={{ marginTop: "-8px" }}>
                    <div className="ed-score-card__left">
                        <div className="ed-score-card__id-row">
                            <span className="ed-score-card__po">PO-2024-014</span>
                            <span className="ed-badge ed-badge--amber">ABOVE AVERAGE</span>
                        </div>
                        <div className="ed-score-card__date-row">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                            <span>Evaluation Date: May 15, 2024</span>
                        </div>
                    </div>
                    <div className="ed-score-card__divider" />
                    <div className="ed-score-card__right">
                        <span className="ed-score-card__number">{overallScore}</span>
                        <span className="ed-score-card__denom">/ 100</span>
                    </div>
                </div>

                {/* Bottom grid */}
                <div className="ed-grid">
                    <div className="ed-card">
                        <h4 className="ed-card__title ed-card__title--icon">
                            <span className="ed-title-icon">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                                </svg>
                            </span>
                            Performance Breakdown
                        </h4>
                        <div className="ed-metrics">
                            {metrics.map((m) => (
                                <div className="ed-metric" key={m.label}>
                                    <div className="ed-metric__top">
                                        <span className="ed-metric__label">{m.label}</span>
                                        <span className="ed-metric__value">{m.value}%</span>
                                    </div>
                                    <div className="ed-bar">
                                        <div className="ed-bar__fill" style={{ width: `${m.value}%` }} />
                                        <div className="ed-bar__dot" style={{ left: `${m.value}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="ed-card">
                        <h4 className="ed-card__title ed-card__title--icon">
                            <span className="ed-title-icon">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                                </svg>
                            </span>
                            Officer Notes
                        </h4>
                        <blockquote className="ed-quote">
                            "Supplier maintained exceptional lead times throughout the manufacturing phase. Quality control documentation was pristine. A slight delay in the final dispatch response was noted, though it did not impact the overall delivery deadline."
                        </blockquote>
                        <div className="ed-officer">
                            <div className="ed-officer__avatar">JS</div>
                            <div className="ed-officer__info">
                                <p className="ed-officer__name">Jameson Sterling</p>
                                <p className="ed-officer__role">Lead Procurement Officer</p>
                            </div>
                            <div className="ed-officer__auth">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "#b3aca4" }}>
                                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                                </svg>
                                <span className="ed-officer__auth-id">AUTHENTIC ID: 8X-992L</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .ed-page {
                    --maroon: #7a1f2b;
                    --maroon-dark: #5c1620;
                    --border: #e7e2dc;
                    --text: #2b2622;
                    --text-soft: #7a736a;
                    --text-faint: #b3aca4;
                    --amber-bg: #fdf0d5;
                    --amber-text: #92660a;
                    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                    color: var(--text);
                    width: 100%;
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    gap: 20px;
                }
                .ed-page * { box-sizing: border-box; min-width: 0; }

                /* Page header */
                .ed-page-header { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 0; }
                .ed-back-btn { display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; flex-shrink: 0; margin-top: 4px; background: #fff; border: 1px solid var(--border); border-radius: 8px; color: var(--maroon); cursor: pointer; transition: background 0.15s ease, transform 0.1s ease; }
                .ed-back-btn:hover { background: #f5f3f0; }
                .ed-back-btn:active { transform: translateY(1px); }

                /* Score card */
                .ed-score-card { display: flex; align-items: center; background: #fff; border: 1px solid var(--border); border-radius: 12px; padding: 20px 28px; justify-content: space-between; }
                .ed-score-card__left { display: flex; flex-direction: column; gap: 10px; }
                .ed-score-card__id-row { display: flex; align-items: center; gap: 10px; }
                .ed-score-card__po { font-size: 20px; font-weight: 800; color: var(--maroon); }
                .ed-score-card__date-row { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--text-soft); }
                .ed-score-card__divider { width: 1px; background: var(--border); align-self: stretch; margin: 0 28px; }
                .ed-score-card__right { display: flex; align-items: baseline; gap: 4px; }
                .ed-score-card__number { font-size: 52px; font-weight: 800; color: var(--maroon); line-height: 1; }
                .ed-score-card__denom { font-size: 18px; font-weight: 600; color: var(--text-faint); }

                /* Badge */
                .ed-badge { display: inline-flex; align-items: center; border-radius: 6px; padding: 3px 10px; font-size: 11px; font-weight: 700; letter-spacing: 0.04em; }
                .ed-badge--amber { background: var(--amber-bg); color: var(--amber-text); }

                /* Bottom grid */
                .ed-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; align-items: start; }
                @media (max-width: 860px) { .ed-grid { grid-template-columns: 1fr; } }

                /* Card */
                .ed-card { background: #fff; border: 1px solid var(--border); border-radius: 12px; padding: 24px; }
                .ed-card__title { font-size: 16px; font-weight: 700; color: var(--maroon); margin: 0 0 20px; }
                .ed-card__title--icon { display: flex; align-items: center; gap: 8px; }
                .ed-title-icon { color: var(--maroon); display: flex; align-items: center; }

                /* Metrics */
                .ed-metrics { display: flex; flex-direction: column; gap: 18px; }
                .ed-metric__top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
                .ed-metric__label { font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--text-soft); }
                .ed-metric__value { font-size: 13px; font-weight: 700; color: var(--maroon); }
                .ed-bar { position: relative; height: 8px; background: #f0ece8; border-radius: 999px; overflow: visible; }
                .ed-bar__fill { height: 100%; border-radius: 999px; background: var(--maroon); }
                .ed-bar__dot { position: absolute; top: 50%; transform: translate(-50%, -50%); width: 14px; height: 14px; border-radius: 50%; background: #fff; border: 3px solid #d1c8c0; }

                /* Officer notes */
                .ed-quote { background: #f0f4fa; border-radius: 8px; padding: 16px 18px; font-size: 14px; font-style: italic; color: var(--text-soft); line-height: 1.7; margin: 0 0 20px; border: none; }
                .ed-officer { display: flex; align-items: center; gap: 12px; }
                .ed-officer__avatar { width: 38px; height: 38px; border-radius: 50%; background: #e7e2dc; color: var(--text-soft); font-size: 13px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
                .ed-officer__info { flex: 1; }
                .ed-officer__name { font-size: 14px; font-weight: 700; margin: 0; color: var(--text); }
                .ed-officer__role { font-size: 11px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: var(--text-faint); margin: 2px 0 0; }
                .ed-officer__auth { display: flex; flex-direction: column; align-items: center; gap: 2px; flex-shrink: 0; }
                .ed-officer__auth-id { font-size: 10px; color: var(--text-faint); white-space: nowrap; }
            `}</style>
        </SupplierLayout>
    );
};

export default EvaluationDetails;