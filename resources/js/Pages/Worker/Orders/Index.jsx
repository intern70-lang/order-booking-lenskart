import { Head, router } from "@inertiajs/react";
import WorkerLayout from "@/Layouts/WorkerLayout";
import StatusBadge from "@/Components/UI/StatusBadge";
import { Card, Table, Typography, Space, Button, Empty, Tag } from "antd";
import { EyeOutlined, ShoppingCartOutlined } from "@ant-design/icons";

const { Text } = Typography;

export default function OrdersIndex({ orders }) {
    const columns = [
        {
            title: "Order",
            key: "id",
            render: (_, row) => (
                <div>
                    <Text strong>#{row.id}</Text>
                    <div>
                        <Text style={{ fontSize: 12, color: "#888" }}>{row.service_name ?? "—"}</Text>
                    </div>
                </div>
            ),
        },
        {
            title: "Category",
            dataIndex: "category_name",
            key: "category_name",
            render: (v) => v ? <Tag>{v}</Tag> : <Text style={{ color: "#ccc" }}>—</Text>,
        },
        {
            title: "Client",
            dataIndex: "client_name",
            key: "client_name",
            render: (v) => <Text style={{ fontSize: 13 }}>{v ?? "—"}</Text>,
        },
        {
            title: "Status",
            dataIndex: "status",
            key: "status",
            render: (s) => <StatusBadge status={s} />,
        },
        {
            title: "Assigned",
            dataIndex: "assigned_at",
            key: "assigned_at",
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
                    onClick={() => router.visit(`/worker/orders/${row.id}`)}
                >
                    View
                </Button>
            ),
        },
    ];

    return (
        <WorkerLayout
            title="Assigned Orders"
            breadcrumbs={[{ label: "Assigned Orders" }]}
        >
            <Head title="Assigned Orders" />

            <Card
                title={
                    <Space>
                        <ShoppingCartOutlined />
                        <Text strong>Active &amp; Assigned Orders</Text>
                    </Space>
                }
                style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                styles={{ body: { padding: 0 } }}
            >
                {(orders ?? []).length === 0 ? (
                    <div style={{ padding: 48 }}>
                        <Empty
                            image={Empty.PRESENTED_IMAGE_SIMPLE}
                            description="No orders assigned to you right now"
                        />
                    </div>
                ) : (
                    <Table
                        columns={columns}
                        dataSource={orders}
                        rowKey="id"
                        pagination={false}
                        size="middle"
                        style={{ fontSize: 13 }}
                    />
                )}
            </Card>
        </WorkerLayout>
    );
}
