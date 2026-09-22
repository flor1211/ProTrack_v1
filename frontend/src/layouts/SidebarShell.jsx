import { useState, useEffect } from "react";

const SidebarShell = ({
    isOpen,
    onClose,
    children,
    bgColor = "#3D0000",
    breakpoint = 1024,
}) => {
    const [isMobile, setIsMobile] = useState(
        typeof window !== "undefined" && window.innerWidth <= breakpoint
    );

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= breakpoint);
        };

        handleResize(); // run once immediately in case breakpoint prop changed
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [breakpoint]);

    // Desktop / large tablet: normal sticky sidebar, always visible, no overlay
    if (!isMobile) {
        return (
            <aside
                style={{
                    width: "240px",
                    minWidth: "240px",
                    height: "100%",
                    minHeight: "100vh",
                    position: "sticky",
                    top: 0,
                    backgroundColor: bgColor,
                    display: "flex",
                    flexDirection: "column",
                    fontFamily: "'Inter', 'Segoe UI', sans-serif",
                    overflow: "hidden",
                    flexShrink: 0,
                    alignSelf: "stretch",
                }}
            >
                {children}
            </aside>
        );
    }

    // Mobile / small tablet: fixed overlay with backdrop, slides in/out
    return (
        <>
            {isOpen && (
                <div
                    onClick={onClose}
                    style={{
                        position: "fixed",
                        inset: 0,
                        backgroundColor: "rgba(0,0,0,0.5)",
                        zIndex: 999,
                        cursor: "pointer",
                    }}
                />
            )}

            <aside
                style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    height: "100vh",
                    width: "240px",
                    backgroundColor: bgColor,
                    display: "flex",
                    flexDirection: "column",
                    fontFamily: "'Inter', 'Segoe UI', sans-serif",
                    transform: isOpen ? "translateX(0)" : "translateX(-100%)",
                    transition: "transform 0.25s ease",
                    zIndex: 1000,
                    overflow: "hidden",
                }}
            >
                {children}
            </aside>
        </>
    );
};

export default SidebarShell;