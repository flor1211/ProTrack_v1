import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from 'react';

import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

const Dashboard = () => {


    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem("access");
        const user = JSON.parse(localStorage.getItem("user") || "null");

        if (!token || !user) {
            navigate("/supplier/login");
        }

    })

    return (
        <SupplierLayout>
            <PageHeader
                title="Dashboard"
                subtitle="Welcome bitch"
            />


        </SupplierLayout>
    )
}

export default Dashboard;