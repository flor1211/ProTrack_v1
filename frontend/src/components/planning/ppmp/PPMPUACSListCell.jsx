import React from "react";

const childLabel = (child) => (
    <span key={child.id} className="d-block">
        <span className="fw-semibold">{child.uacs_code}</span>
        <span> — {child.description}</span>
    </span>
);

export default function PPMPUACSListCell({ selection, savedSubObjectCode }) {
    if (savedSubObjectCode !== undefined) {
        if (!savedSubObjectCode) {
            return <span className="small text-muted">—</span>;
        }

        return (
            <div className="small" style={{ minWidth: "190px", maxWidth: "300px" }}>
                <div className="fw-semibold">{savedSubObjectCode.uacs_code}</div>
                <div>{savedSubObjectCode.description}</div>
            </div>
        );
    }

    if (!selection) {
        return <span className="small text-muted">Not yet classified</span>;
    }

    const children = selection.sub_object_codes || [];

    return (
        <div className="small" style={{ minWidth: "190px", maxWidth: "300px" }}>
            <div className="fw-semibold">{selection.uacs_code}</div>
            <div>{selection.object_code}</div>

            {children.length === 0 ? (
                <div className="text-muted mt-1">No eligible Sub-Object Codes</div>
            ) : children.length === 1 ? (
                <div className="mt-2">
                    <div className="text-muted fw-semibold mb-1">Sub-Object Code</div>
                    {childLabel(children[0])}
                </div>
            ) : (
                <details className="mt-2">
                    <summary className="text-primary" style={{ cursor: "pointer" }}>
                        Sub-Object Codes ({children.length})
                    </summary>
                    <div className="mt-2 d-grid gap-1">
                        {children.map(childLabel)}
                    </div>
                </details>
            )}
        </div>
    );
}
