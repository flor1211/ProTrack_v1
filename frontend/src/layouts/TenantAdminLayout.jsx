import Sidebar from '../components/tenantadmin/TenantSidebar';
import PageHeader from '../components/tenantadmin/TenantPageHeader';

import { getCurrentUser } from "../services/authService";
import { useState, useEffect } from "react";

const TenantAdminLayout = ({ children }) => {


    const user = JSON.parse(localStorage.getItem("user"));

    return (

        <div className="d-flex">

            <Sidebar user={user} />

            <div className="flex-grow-1">

                <PageHeader user={user} />

                <div className="p-4">

                    {children}

                </div>

            </div>

        </div>

    );
};

export default TenantAdminLayout;