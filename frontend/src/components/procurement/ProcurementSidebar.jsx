import { NavLink } from "react-router-dom";

import {
    FiGrid,
    FiClipboard,
    FiFileText,
    FiShield,
    FiBarChart2,
    FiTrendingUp,
    FiUser,
    FiUsers,
    FiPackage,
    FiLogOut
} from 'react-icons/fi';

import {
    FaGear
} from 'react-icons/fa6';

import { BsRobot } from 'react-icons/bs';

import { getUser } from "../../utils/auth";

import { canManageUsers, canViewAnalytics } from '../../utils/permisions';

import { useState } from 'react';
import { useNavigate } from "react-router-dom";

import LogoutModal from '../auth/LogoutModal';
import { logout } from '../../utils/auth';

const ProcurementSidebar = () => {

    const user = getUser();

    const [showLogout, setShowLogout] = useState(false);

    const navigate = useNavigate();

    const initials = `${user?.first_name?.[0] ?? ""}${user?.last_name?.[0] ?? ""}`;
    const roleNames = {

        PROCUREMENT_HEAD: "Procurement Head",
        PROCUREMENT_STAFF: "Procurement Staff"

    };
    const handleLogout = () => {

        logout();
        setShowLogout(false);
        navigate("/login", { replace: true });

    }

    return (

        <aside
            className="bg-dark text-white d-flex flex-column"
            style={{
                width: 250,
                minHeight: "100vh"
            }}
        >

            {/* Logo */}

            <div className="p-4 border-bottom border-secondary">
                <div className="d-flex align-items-center">

                    <div
                        className="bg-danger rounded me-3 d-flex align-items-center justify-content-center"
                        style={{
                            width: 38,
                            height: 38
                        }}
                    >

                    </div>

                    <div>

                        <h5 className="mb-0 fw-bold">

                            BSUProTrack

                        </h5>

                        <small className="text-secondary">

                            Procurement Staff

                        </small>

                    </div>

                </div>
            </div>

            {/* Navigation */}
            <div className="flex-grow-1 px-3">

                <SidebarTitle
                    title="Overview"
                />

                <SidebarItem
                    to="/procurement/dashboard"
                    icon={<FiGrid />}
                    label="Dashboard"
                />

                <SidebarTitle
                    title="Operations"
                />

                <SidebarItem
                    to="/procurement/prs"
                    icon={<FiClipboard />}
                    label="PR Management"
                    badge={6}
                />

                <SidebarItem
                    to="/procurement/purchase-orders"
                    icon={<FiFileText />}
                    label="Purchase Orders"
                />

                <SidebarItem
                    to="/procurement/ppmp"
                    icon={<FiPackage />}
                    label="PPMP Review"
                    badge={2}
                />

                <SidebarTitle
                    title="Suppliers"
                />

                <SidebarItem
                    to="/procurement/suppliers"
                    icon={<FiUsers />}
                    label="Supplier List"
                />

                <SidebarItem
                    to="/procurement/pending-documents"
                    icon={<FiShield />}
                    label="Documents"
                    badge={3}
                />

                <SidebarTitle
                    title="Intelligence"
                />

                <SidebarItem
                    to="/procurement/compliance"
                    icon={<BsRobot />}
                    label="AI Compliance"
                />

                {
                    canViewAnalytics(user) && (

                        <SidebarItem
                            to="/procurement/analytics"
                            icon={<FiTrendingUp />}
                            label="Analytics"
                        />

                    )
                }

                <SidebarItem
                    to="/procurement/reports"
                    icon={<FiBarChart2 />}
                    label="Reports"
                />

                <SidebarTitle
                    title="Account"
                />

                <SidebarItem
                    to="/procurement/profile"
                    icon={<FiUser />}
                    label="My Profile"
                />

                <SidebarItem
                    to="/procurement/settings"
                    icon={<FaGear />}
                    label="Settings"
                />

            </div>

            {/* Footer */}

            <div className="border-top border-secondary p-3">
                <div className="d-flex align-items-center">

                    <div
                        className="rounded-circle bg-danger d-flex align-items-center justify-content-center me-3"
                        style={{
                            width: 38,
                            height: 38
                        }}
                    >
                        {initials}
                    </div>

                    <div className="flex-grow-1">

                        <div
                            className="fw-semibold"
                        >
                            {user?.first_name} {user?.last_name}
                        </div>

                        <small>
                            {roleNames[user.role]}
                        </small>

                    </div>

                    <button
                        className="btn btn-link text-light p-0"
                        onClick={() =>
                            setShowLogout(true)
                        }
                    >

                        <FiLogOut
                            style={{
                                cursor: "pointer"
                            }}
                        />

                    </button>


                </div>
            </div>

            <LogoutModal
                show={showLogout}
                onClose={() => setShowLogout(false)}
                onConfirm={handleLogout}
            />

        </aside>

    );
};

const SidebarTitle = ({ title }) => (

    <div
        className="text-uppercase text-secondary fw-bold small mt-4 mb-2"
        style={{
            letterSpacing: 1
        }}
    >
        {title}
    </div>

);

const SidebarItem = ({
    to,
    icon,
    label,
    badge
}) => (

    <NavLink
        to={to}
        className={({ isActive }) =>
            `d-flex align-items-center justify-content-between text-decoration-none px-3 py-2 rounded mb-2 ${isActive
                ? "bg-danger text-white"
                : "text-light"
            }`
        }
    >

        <div className="d-flex align-items-center">

            <span className="me-3">
                {icon}
            </span>

            <span
                style={{
                    fontSize: "14px"
                }}
            >
                {label}
            </span>

        </div>

        {
            badge && (
                <span className="badge rounded-pill bg-danger">
                    {badge}
                </span>
            )
        }

    </NavLink>

);

export default ProcurementSidebar;