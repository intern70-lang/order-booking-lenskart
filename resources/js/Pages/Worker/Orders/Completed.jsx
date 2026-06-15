import { Head, router } from "@inertiajs/react";
import WorkerLayout from "@/Layouts/WorkerLayout";
import StatusBadge from "@/Components/UI/StatusBadge";
import { Card, Table, Typography, Space, Button, Tag } from "antd";
import { CheckCircleOutlined, EyeOutlined } from "@ant-design/icons";

const { Text } = Typography;

export default function Completed({ orders }) {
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
            render: (s) => <StatusBadge status={s} size="small" />,
        },
        {
            title: "Completed",
            dataIndex: "completed_at",
            key: "completed_at",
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
            title="Completed Orders"
            breadcrumbs={[{ label: "Completed Orders" }]}
        >
            <Head title="Completed Orders" />

            <Card
                title={
                    <Space>
                        <CheckCircleOutlined />
                        <Text strong>Completed Orders</Text>
                    </Space>
                }
                style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                styles={{ body: { padding: 0 } }}
            >
                <Table
                    columns={columns}
                    dataSource={orders?.data ?? []}
                    rowKey="id"
                    pagination={{
                        current: orders?.currentPage,
                        pageSize: orders?.perPage,
                        total: orders?.total,
                        onChange: (page) =>
                            router.get("/worker/orders/completed", { page }, { replace: true }),
                    }}
                    size="middle"
                    style={{ fontSize: 13 }}
                />
            </Card>
        </WorkerLayout>
    );
}
