import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const SidebarShell = ({
    isOpen,
    onClose,
    children,
    bgColor = "var(--brand-primary)",
    breakpoint = 1024,
}) => {
    const { pathname } = useLocation();

    const [isMobile, setIsMobile] = useState(
        typeof window !== "undefined" && window.innerWidth <= breakpoint
    );

    // Skip the slide animation on first paint so the sidebar never "flashes"
    // in after login. Transitions are enabled only after the first render.
    const [animate, setAnimate] = useState(false);

    // Keep the latest values available inside effects without re-running them
    const isOpenRef = useRef(isOpen);
    const onCloseRef = useRef(onClose);
    isOpenRef.current = isOpen;
    onCloseRef.current = onClose;

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= breakpoint);
        };

        handleResize(); // run once immediately in case breakpoint prop changed
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [breakpoint]);

    useEffect(() => {
        const frame = requestAnimationFrame(() => setAnimate(true));
        return () => cancelAnimationFrame(frame);
    }, []);

    // 1) On mount (e.g. right after logging in) and whenever the screen becomes
    //    mobile, start with the sidebar closed.
    // 2) Whenever the page changes, close it automatically.
    useEffect(() => {
        if (isMobile && isOpenRef.current) {
            onCloseRef.current?.();
        }
    }, [pathname, isMobile]);

    // Desktop / large tablet: normal sticky sidebar, always visible, no overlay
    if (!isMobile) {
        return (
            <aside
                className="tenant-portal-sidebar"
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

    // Close right away when a link inside the sidebar is clicked
    // (also covers clicking the link of the page you're already on)
    const handleSidebarClick = (e) => {
        if (e.target.closest("a[href]")) {
            onClose?.();
        }
    };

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
                className="tenant-portal-sidebar"
                onClick={handleSidebarClick}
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
                    transition: animate ? "transform 0.25s ease" : "none",
                    visibility: animate ? "visible" : "hidden",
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
