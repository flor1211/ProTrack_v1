import {
    CheckCircle2, Clock, Check, Trophy, FileBox,
    BarChart3, History, RefreshCw, HelpCircle, Eye, ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

const award = {
    amount: "₱616,000.00",
    awardDate: "Jun 25, 2026",
    validUntil: "Jul 25, 2026",
    daysLeft: 28,
    validityPercent: 65,
};

const timeline = [
    { key: "submitted", label: "Submitted", date: "Jun 15, 2026 • 10:30 AM", description: "Quotation documents successfully uploaded and verified.", icon: Check, state: "done" },
    { key: "under-review", label: "Under Review", date: "Jun 18, 2026 • 02:15 PM", description: "Technical and financial evaluation completed by the procurement committee.", icon: Check, state: "done" },
    { key: "awarded", label: "Awarded", date: "Jun 25, 2026 • 10:45 AM", description: "Official notice of award issued. Contract generation is in progress.", icon: Trophy, state: "current", badge: "CURRENT STATUS" },
    { key: "purchase-order", label: "Purchase Order (PO)", date: "In Progress", description: null, icon: FileBox, state: "upcoming" },
];

const TimelineItem = ({ item, isLast }) => {
    const { label, date, description, icon: Icon, state, badge } = item;
    return (
        <li className={`aw-timeline__item aw-timeline__item--${state}`}>
            <span className="aw-timeline__marker"><Icon size={16} /></span>
            {!isLast && <span className="aw-timeline__line" />}
            <div className="aw-timeline__content">
                <div className="aw-timeline__heading">
                    <span className="aw-timeline__label">{label}</span>
                    {badge && <span className="aw-timeline__badge">{badge}</span>}
                </div>
                <p className="aw-timeline__date">{date}</p>
                {description && <p className="aw-timeline__desc">{description}</p>}
            </div>
        </li>
    );
};

const Awarded = () => {
    const navigate = useNavigate();
    return (
        <SupplierLayout>
            <div className="aw-page">
                <div className="aw-page-header">
                    <button
                        type="button"
                        className="aw-back-btn"
                        aria-label="Go back"
                        onClick={() => navigate(-1)}
                    >
                        <ArrowLeft size={18} />
                    </button>
                    <PageHeader
                        title="Quotation Status"
                        subtitle="Your quotation has been awarded — congratulations!"
                    />
                </div>

                <div className="aw-stack">
                    <div className="aw-card aw-banner">
                        <div className="aw-banner__content">
                            <span className="aw-banner__icon-wrap"><CheckCircle2 size={18} /></span>
                            <div className="aw-banner__text-col">
                                <h3 className="aw-banner__title">Quotation is Awarded</h3>
                                <p className="aw-banner__text">
                                    Congratulations! Your quotation has been selected. The procurement team has finalized the decision and your proposal was the best fit for this project.
                                </p>
                            </div>
                            <div className="aw-banner__meta-row">
                                <span className="aw-pill aw-pill--green">AWARDED</span>
                                <span className="aw-updated"><RefreshCw size={14} />Updated Jun 25, 2026</span>
                            </div>
                        </div>
                    </div>

                    <div className="aw-grid">
                        <div className="aw-card">
                            <h4 className="aw-card__title"><BarChart3 size={16} />Award Details</h4>
                            <div className="aw-detail-row">
                                <div>
                                    <p className="aw-summary-label">Quotation Amount</p>
                                    <p className="aw-summary-value aw-summary-value--amount">{award.amount}</p>
                                </div>
                                <div>
                                    <p className="aw-summary-label">Award Date</p>
                                    <p className="aw-summary-value">{award.awardDate}</p>
                                </div>
                            </div>
                            <div className="aw-validity">
                                <div className="aw-validity__top">
                                    <div>
                                        <p className="aw-summary-label">Valid Until</p>
                                        <p className="aw-summary-value">{award.validUntil}</p>
                                    </div>
                                    <span className="aw-pill aw-pill--maroon-soft">
                                        <Clock size={12} />{award.daysLeft} DAYS LEFT
                                    </span>
                                </div>
                                <div className="aw-progress">
                                    <div className="aw-progress__fill" style={{ width: `${award.validityPercent}%` }} />
                                </div>
                            </div>
                            <div className="aw-help-box">
                                <span className="aw-help-box__icon"><HelpCircle size={16} /></span>
                                <p className="aw-help-box__text">
                                    <strong>Need help with the PO?</strong><br />
                                    Contact your assigned procurement officer for any clarifications regarding delivery terms.
                                </p>
                            </div>
                            <button type="button" className="aw-btn aw-btn--primary" onClick={() => navigate(-1)}>
                                <Eye size={16} />View Purchase Order (PO)
                            </button>
                        </div>

                        <div className="aw-card">
                            <div className="aw-card__header">
                                <h4 className="aw-card__title"><History size={16} />Status Timeline</h4>
                                <span className="aw-live-badge">LIVE UPDATES</span>
                            </div>
                            <ol className="aw-timeline">
                                {timeline.map((item, index) => (
                                    <TimelineItem key={item.key} item={item} isLast={index === timeline.length - 1} />
                                ))}
                            </ol>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .aw-page { --maroon: #7a1f2b; --maroon-dark: #5c1620; --maroon-soft-bg: #fdeceb; --green: #1f8a4c; --green-dark: #166e3c; --green-bg: #e5f6ec; --green-icon-bg: #d4f1de; --border: #e7e2dc; --text: #2b2622; --text-soft: #7a736a; --text-faint: #b3aca4; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: var(--text); width: 100%; max-width: 100%; box-sizing: border-box; overflow-x: hidden; }
                .aw-page * { box-sizing: border-box; min-width: 0; }
                .aw-page-header { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 4px; }
                .aw-back-btn { display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; flex-shrink: 0; margin-top: 4px; background: #fff; border: 1px solid var(--border); border-radius: 8px; color: var(--maroon); cursor: pointer; transition: background 0.15s ease, transform 0.1s ease; }
                .aw-back-btn:hover { background: #f5f3f0; }
                .aw-back-btn:active { transform: translateY(1px); }
                .aw-stack { display: flex; flex-direction: column; gap: 24px; margin-top: -10px; width: 100%; max-width: 100%; }
                .aw-card { background: #fff; border: 1px solid var(--border); border-radius: 12px; padding: 24px; width: 100%; box-sizing: border-box; position: relative; }
                .aw-card__header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
                .aw-card__title { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 700; color: var(--maroon); margin: 0 0 4px; }
                .aw-banner { overflow: hidden; background: #ffffff; padding: 18px 24px; }
                .aw-banner__content { position: relative; display: flex; align-items: center; gap: 14px; }
                .aw-banner__text-col { flex: 1; min-width: 0; }
                .aw-banner__icon-wrap { flex-shrink: 0; width: 40px; height: 40px; border-radius: 10px; background: var(--green-icon-bg); display: flex; align-items: center; justify-content: center; color: var(--green); }
                .aw-banner__meta-row { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; flex-shrink: 0; }
                .aw-banner__title { font-size: 19px; font-weight: 700; margin: 0; color: var(--text); }
                .aw-banner__text { margin: 6px 0 0; font-size: 14px; color: var(--text-soft); max-width: none; word-break: break-word; }
                .aw-updated { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-faint); white-space: nowrap; }
                @media (max-width: 640px) { .aw-banner__content { flex-direction: column; } .aw-banner__meta-row { align-items: flex-start; flex-direction: row; } }
                .aw-pill { display: inline-flex; align-items: center; gap: 4px; border-radius: 999px; padding: 4px 12px; font-size: 11px; font-weight: 700; letter-spacing: 0.03em; white-space: nowrap; }
                .aw-pill--green { background: var(--green-bg); color: var(--green-dark); }
                .aw-pill--maroon-soft { background: var(--maroon-soft-bg); color: var(--maroon); }
                .aw-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; align-items: start; }
                @media (max-width: 900px) { .aw-grid { grid-template-columns: 1fr; } }
                .aw-detail-row { display: flex; justify-content: space-between; gap: 16px; padding-bottom: 16px; margin-bottom: 16px; border-bottom: 1px solid #f3f1ee; }
                .aw-summary-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em; color: var(--text-faint); margin: 0 0 6px; }
                .aw-summary-value { font-weight: 600; margin: 0; color: var(--text); word-break: break-word; }
                .aw-summary-value--amount { font-size: 20px; font-weight: 800; color: var(--maroon); }
                .aw-validity { padding-bottom: 16px; margin-bottom: 16px; border-bottom: 1px solid #f3f1ee; }
                .aw-validity__top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
                .aw-progress { width: 100%; height: 8px; border-radius: 999px; background: #f0ece8; overflow: hidden; }
                .aw-progress__fill { height: 100%; border-radius: 999px; background: linear-gradient(to right, var(--maroon-dark), var(--maroon)); }
                .aw-help-box { display: flex; gap: 10px; background: #f9f8f6; border-radius: 10px; padding: 12px 14px; margin-bottom: 16px; }
                .aw-help-box__icon { flex-shrink: 0; width: 28px; height: 28px; border-radius: 50%; background: #f0ece8; color: var(--text-soft); display: flex; align-items: center; justify-content: center; }
                .aw-help-box__text { font-size: 12px; color: var(--text-soft); margin: 0; line-height: 1.5; }
                .aw-btn { width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; border-radius: 8px; padding: 8px 10px; font-size: 13px; font-weight: 600; border: none; cursor: pointer; transition: background 0.15s ease, transform 0.1s ease; min-height: 36px; }
                .aw-btn:active { transform: translateY(1px); }
                .aw-btn--primary { background: var(--maroon); color: #fff; }
                .aw-btn--primary:hover { background: var(--maroon-dark); }
                .aw-live-badge { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em; color: var(--text-faint); }
                .aw-timeline { list-style: none; margin: 0; padding: 0; }
                .aw-timeline__item { position: relative; display: flex; gap: 14px; padding-bottom: 28px; }
                .aw-timeline__item:last-child { padding-bottom: 0; }
                .aw-timeline__marker { position: relative; z-index: 1; flex-shrink: 0; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid var(--border); background: #fff; color: var(--text-faint); }
                .aw-timeline__item--done .aw-timeline__marker { border-color: var(--maroon); background: var(--maroon); color: #fff; }
                .aw-timeline__item--current .aw-timeline__marker { border-color: var(--maroon); background: #fff; color: var(--maroon); }
                .aw-timeline__line { position: absolute; left: 19px; top: 40px; bottom: 0; width: 2px; background: var(--border); }
                .aw-timeline__item--done .aw-timeline__line { background: var(--maroon); }
                .aw-timeline__content { padding-top: 6px; min-width: 0; overflow: hidden; }
                .aw-timeline__heading { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
                .aw-timeline__label { font-size: 14px; font-weight: 700; color: var(--text-faint); }
                .aw-timeline__item--done .aw-timeline__label { color: var(--text); }
                .aw-timeline__item--current .aw-timeline__label { color: var(--maroon); }
                .aw-timeline__badge { background: var(--green-bg); color: var(--green-dark); border-radius: 999px; padding: 2px 8px; font-size: 10px; font-weight: 700; letter-spacing: 0.03em; }
                .aw-timeline__date { font-size: 12px; color: var(--text-faint); margin: 4px 0 0; }
                .aw-timeline__item--done .aw-timeline__date, .aw-timeline__item--current .aw-timeline__date { color: var(--text-soft); }
                .aw-timeline__desc { font-size: 13px; color: var(--text-faint); margin: 4px 0 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
            `}</style>
        </SupplierLayout>
    );
};

export default Awarded;