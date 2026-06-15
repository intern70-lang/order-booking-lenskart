import { Head, router } from "@inertiajs/react";
import ClientLayout from "@/Layouts/ClientLayout";
import { Card, Table, Select, Tag, Typography, Space } from "antd";
import {
    ArrowUpOutlined, ArrowDownOutlined, RollbackOutlined, SyncOutlined,
} from "@ant-design/icons";

const { Text } = Typography;

const TYPE_CONFIG = {
    credit_purchase: { label: "Top-up", color: "#16a34a", bg: "#f0fdf4", icon: <ArrowUpOutlined /> },
    credit_spend: { label: "Spent", color: "#dc2626", bg: "#fef2f2", icon: <ArrowDownOutlined /> },
    revision_charge: { label: "Revision", color: "#d97706", bg: "#fffbeb", icon: <SyncOutlined /> },
    refund: { label: "Refund", color: "#2563eb", bg: "#eff6ff", icon: <RollbackOutlined /> },
};

function TypeTag({ type }) {
    const cfg = TYPE_CONFIG[type] ?? { label: type, color: "#888", bg: "#f3f4f6" };
    return (
        <span style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            background: cfg.bg, color: cfg.color,
            fontSize: 12, fontWeight: 600,
            padding: "2px 8px", borderRadius: 4,
        }}>
            {cfg.label}
        </span>
    );
}

export default function Transactions({ transactions, filters, types }) {
    const handleTypeChange = (val) => {
        router.get("/client/transactions", { type: val ?? "" }, { replace: true });
    };

    const columns = [
        {
            title: "Date",
            dataIndex: "created_at",
            key: "created_at",
            render: (d) => (
                <Text style={{ fontSize: 12, color: "#888" }}>
                    {d ? new Date(d).toLocaleString() : "—"}
                </Text>
            ),
        },
        {
            title: "Type",
            dataIndex: "type",
            key: "type",
            render: (t) => <TypeTag type={t} />,
        },
        {
            title: "Credits",
            dataIndex: "credits",
            key: "credits",
            render: (v) => {
                const isPositive = v >= 0;
                return (
                    <Text style={{ fontWeight: 700, fontSize: 14, color: isPositive ? "#16a34a" : "#dc2626" }}>
                        {isPositive ? "+" : ""}{(v ?? 0).toLocaleString()}
                    </Text>
                );
            },
        },
        {
            title: "Description",
            dataIndex: "description",
            key: "description",
            render: (desc) => <Text style={{ fontSize: 13, color: "#555" }}>{desc ?? "—"}</Text>,
        },
        {
            title: "Order",
            dataIndex: "order_id",
            key: "order_id",
            render: (id) =>
                id ? (
                    <Text
                        style={{ color: "#6d28d9", cursor: "pointer", fontWeight: 600, fontSize: 13 }}
                        onClick={() => router.visit(`/client/orders/${id}`)}
                    >
                        #{id}
                    </Text>
                ) : (
                    <Text style={{ color: "#ccc" }}>—</Text>
                ),
        },
        {
            title: "Status",
            dataIndex: "status",
            key: "status",
            render: (s) => <Tag>{s}</Tag>,
        },
    ];

    const typeOptions = [
        { value: "", label: "All Types" },
        ...(types ?? []).map((t) => ({ value: t, label: TYPE_CONFIG[t]?.label ?? t })),
    ];

    return (
        <ClientLayout title="Transactions" breadcrumbs={[{ label: "Transactions" }]}>
            <Head title="Transactions" />

            <Card
                title={<Text strong>Transaction History</Text>}
                extra={
                    <Select
                        value={filters?.type || undefined}
                        placeholder="All Types"
                        allowClear
                        onChange={handleTypeChange}
                        style={{ width: 150 }}
                        options={typeOptions}
                    />
                }
                style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                styles={{ body: { padding: 0 } }}
            >
                <Table
                    columns={columns}
                    dataSource={transactions?.data ?? []}
                    rowKey="id"
                    pagination={{
                        current: transactions?.currentPage,
                        pageSize: transactions?.perPage,
                        total: transactions?.total,
                        onChange: (page) =>
                            router.get("/client/transactions", { ...filters, page }, { replace: true }),
                    }}
                    size="middle"
                    style={{ fontSize: 13 }}
                />
            </Card>
        </ClientLayout>
    );
}
