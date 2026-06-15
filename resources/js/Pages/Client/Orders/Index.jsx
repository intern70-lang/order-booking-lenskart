import { Head, router } from "@inertiajs/react";
import ClientLayout from "@/Layouts/ClientLayout";
import StatusBadge from "@/Components/UI/StatusBadge";
import { Card, Table, Select, Typography, Space, Button, Empty } from "antd";
import { EyeOutlined, ShoppingCartOutlined } from "@ant-design/icons";

const { Text } = Typography;

const STATUS_OPTIONS = [
    { value: "", label: "All Statuses" },
    { value: "pending", label: "Pending" },
    { value: "assigned", label: "Assigned" },
    { value: "in_progress", label: "In Progress" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
];

export default function OrdersIndex({ orders, filters }) {
    const handleStatusChange = (status) => {
        router.get("/client/orders", { status: status ?? "" }, { replace: true });
    };

    const columns = [
        {
            title: "Order",
            key: "id",
            render: (_, row) => (
                <div>
                    <Text strong>#{row.id}</Text>
                    <div><Text style={{ fontSize: 12, color: "#888" }}>{row.service_name ?? "—"}</Text></div>
                </div>
            ),
        },
        {
            title: "Category",
            dataIndex: "category_name",
            key: "category_name",
            render: (v) => <Text style={{ fontSize: 13, color: "#666" }}>{v ?? "—"}</Text>,
        },
        {
            title: "Worker",
            key: "worker",
            render: (_, row) =>
                row.assigned_worker ? (
                    <Text style={{ fontSize: 13 }}>{row.assigned_worker.name}</Text>
                ) : (
                    <Text style={{ color: "#ccc", fontSize: 13 }}>Unassigned</Text>
                ),
        },
        {
            title: "Credits",
            dataIndex: "credits_used",
            key: "credits_used",
            render: (v) => (
                <Text style={{ fontWeight: 600, color: "#6d28d9" }}>
                    {(v ?? 0).toLocaleString()}
                </Text>
            ),
        },
        {
            title: "Status",
            dataIndex: "status",
            key: "status",
            render: (s) => <StatusBadge status={s} />,
        },
        {
            title: "Date",
            dataIndex: "created_at",
            key: "created_at",
            render: (d) => (
                <Text style={{ fontSize: 12, color: "#888" }}>
                    {d ? new Date(d).toLocaleDateString() : "—"}
                </Text>
            ),
        },
        {
            key: "actions",
            render: (_, row) => (
                <Button
                    icon={<EyeOutlined />}
                    size="small"
                    onClick={() => router.visit(`/client/orders/${row.id}`)}
                >
                    View
                </Button>
            ),
        },
    ];

    return (
        <ClientLayout
            title="My Orders"
            breadcrumbs={[{ label: "My Orders" }]}
        >
            <Head title="My Orders" />

            <Card
                title={
                    <Space>
                        <ShoppingCartOutlined />
                        <Text strong>Order History</Text>
                    </Space>
                }
                extra={
                    <Select
                        value={filters?.status || undefined}
                        placeholder="All Statuses"
                        allowClear
                        onChange={handleStatusChange}
                        style={{ width: 160 }}
                        options={STATUS_OPTIONS}
                    />
                }
                style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                styles={{ body: { padding: 0 } }}
            >
                {(orders?.data ?? []).length === 0 ? (
                    <div style={{ padding: 48 }}>
                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No orders yet">
                            <Button
                                type="primary"
                                style={{ background: "#1e1b4b", borderColor: "#1e1b4b" }}
                                onClick={() => router.visit("/client/services")}
                            >
                                Browse Services
                            </Button>
                        </Empty>
                    </div>
                ) : (
                    <Table
                        columns={columns}
                        dataSource={orders?.data ?? []}
                        rowKey="id"
                        pagination={{
                            current: orders?.currentPage,
                            pageSize: orders?.perPage,
                            total: orders?.total,
                            onChange: (page) =>
                                router.get("/client/orders", { ...filters, page }, { replace: true }),
                        }}
                        size="middle"
                        style={{ fontSize: 13 }}
                    />
                )}
            </Card>
        </ClientLayout>
    );
}
