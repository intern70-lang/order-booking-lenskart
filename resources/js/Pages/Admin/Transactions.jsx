import { useState, useCallback } from "react";
import { Head, router } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import DataTable from "@/Components/UI/DataTable";
import StatusBadge from "@/Components/UI/StatusBadge";
import { Select, Tag, Typography, Space, Tooltip } from "antd";
import {
    WalletOutlined,
    ArrowUpOutlined,
    ArrowDownOutlined,
    RollbackOutlined,
    SyncOutlined,
} from "@ant-design/icons";

const { Text } = Typography;

const TYPE_CONFIG = {
    credit_purchase: { label: "Credit Purchase", color: "#16a34a", bg: "#f0fdf4", icon: <ArrowUpOutlined /> },
    credit_spend: { label: "Credit Spend", color: "#dc2626", bg: "#fef2f2", icon: <ArrowDownOutlined /> },
    revision_charge: { label: "Revision Charge", color: "#d97706", bg: "#fffbeb", icon: <SyncOutlined /> },
    refund: { label: "Refund", color: "#2563eb", bg: "#eff6ff", icon: <RollbackOutlined /> },
};

function TypeBadge({ type }) {
    const cfg = TYPE_CONFIG[type] || { label: type, color: "#6b7280", bg: "#f3f4f6", icon: null };
    return (
        <span style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            background: cfg.bg, color: cfg.color,
            fontSize: 12, fontWeight: 600,
            padding: "2px 8px", borderRadius: 4,
        }}>
            {cfg.icon}
            {cfg.label}
        </span>
    );
}

export default function Transactions({ transactions, filters, types }) {
    const [search, setSearch] = useState(filters.search ?? "");
    const [typeFilter, setTypeFilter] = useState(filters.type ?? "");

    const reload = useCallback((overrides = {}) => {
        router.get("/admin/transactions", {
            search: search,
            type: typeFilter,
            ...overrides,
        }, { preserveState: true, replace: true });
    }, [search, typeFilter]);

    const handleSearch = (val) => {
        setSearch(val);
        reload({ search: val });
    };

    const handleTypeChange = (val) => {
        setTypeFilter(val ?? "");
        reload({ type: val ?? "" });
    };

    const columns = [
        {
            title: "ID",
            dataIndex: "id",
            key: "id",
            width: 70,
            render: (id) => <Text style={{ fontSize: 12, color: "#999" }}>#{id}</Text>,
        },
        {
            title: "Type",
            dataIndex: "type",
            key: "type",
            render: (type) => <TypeBadge type={type} />,
        },
        {
            title: "Credits",
            dataIndex: "credits",
            key: "credits",
            render: (credits) => {
                const isPositive = credits >= 0;
                return (
                    <Text style={{ fontWeight: 600, color: isPositive ? "#16a34a" : "#dc2626" }}>
                        {isPositive ? "+" : ""}{credits?.toLocaleString()}
                    </Text>
                );
            },
        },
        {
            title: "User",
            key: "user",
            render: (_, row) => (
                <div>
                    <Text style={{ fontWeight: 500 }}>{row.user?.name ?? "—"}</Text>
                    <br />
                    <Text style={{ fontSize: 12, color: "#999" }}>{row.user?.email ?? ""}</Text>
                </div>
            ),
        },
        {
            title: "Order",
            dataIndex: "order_id",
            key: "order_id",
            render: (orderId) =>
                orderId ? (
                    <Text
                        style={{ color: "#2563eb", cursor: "pointer", fontSize: 13 }}
                        onClick={() => router.visit(`/admin/orders/${orderId}`)}
                    >
                        #{orderId}
                    </Text>
                ) : (
                    <Text style={{ color: "#ccc" }}>—</Text>
                ),
        },
        {
            title: "Description",
            dataIndex: "description",
            key: "description",
            render: (desc) => (
                <Tooltip title={desc}>
                    <Text style={{ fontSize: 13, color: "#555", maxWidth: 220, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {desc ?? "—"}
                    </Text>
                </Tooltip>
            ),
        },
        {
            title: "Status",
            dataIndex: "status",
            key: "status",
            render: (status) => <StatusBadge status={status} />,
        },
        {
            title: "Date",
            dataIndex: "created_at",
            key: "created_at",
            render: (date) => (
                <Text style={{ fontSize: 12, color: "#888" }}>
                    {date ? new Date(date).toLocaleString() : "—"}
                </Text>
            ),
        },
    ];

    const typeOptions = [
        { value: "", label: "All Types" },
        ...(types ?? []).map((t) => ({
            value: t,
            label: TYPE_CONFIG[t]?.label ?? t,
        })),
    ];

    return (
        <AdminLayout
            title="Transactions"
            breadcrumbs={[{ label: "Transactions" }]}
        >
            <Head title="Transactions" />

            

            <DataTable
                columns={columns}
                dataSource={transactions.data ?? []}
                rowKey="id"
                searchPlaceholder="Search by user name or email…"
                onSearch={handleSearch}
                filters={
                    <Select
                        value={typeFilter || undefined}
                        placeholder="All Types"
                        allowClear
                        onChange={handleTypeChange}
                        style={{ width: 160 }}
                        options={typeOptions}
                    />
                }
                pagination={{
                    current: transactions.currentPage,
                    // pageSize: transactions.perPage,
                    total: transactions.total,
                    onChange: (page) => reload({ page }),
                }}
                onReload={() => reload()}
            />
        </AdminLayout>
    );
}
