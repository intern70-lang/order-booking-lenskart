import { Head, router } from "@inertiajs/react";
import WorkerLayout from "@/Layouts/WorkerLayout";
import StatsCard from "@/Components/UI/StatsCard";
import StatusBadge from "@/Components/UI/StatusBadge";
import {
    Row, Col, Card, Table, Typography, Space, Button, Empty,
} from "antd";
import {
    ShoppingCartOutlined, SyncOutlined, CheckCircleOutlined,
    ClockCircleOutlined, ArrowRightOutlined,
} from "@ant-design/icons";

const { Text } = Typography;

export default function Dashboard({ stats, activeOrders }) {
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
            key: "action",
            render: (_, row) => (
                <Button type="link" size="small" onClick={() => router.visit(`/worker/orders/${row.id}`)}>
                    View
                </Button>
            ),
        },
    ];

    return (
        <WorkerLayout title="Dashboard" breadcrumbs={[{ label: "Dashboard" }]}>
            <Head title="Worker Dashboard" />

            {/* Stats */}
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={12} sm={6}>
                    <StatsCard
                        title="Assigned"
                        value={stats.assigned ?? 0}
                        icon={<ClockCircleOutlined />}
                        color="#d97706"
                    />
                </Col>
                <Col xs={12} sm={6}>
                    <StatsCard
                        title="In Progress"
                        value={stats.in_progress ?? 0}
                        icon={<SyncOutlined />}
                        color="#2563eb"
                    />
                </Col>
                <Col xs={12} sm={6}>
                    <StatsCard
                        title="Completed"
                        value={stats.completed ?? 0}
                        icon={<CheckCircleOutlined />}
                        color="#16a34a"
                    />
                </Col>
                <Col xs={12} sm={6}>
                    <StatsCard
                        title="Total Orders"
                        value={stats.total ?? 0}
                        icon={<ShoppingCartOutlined />}
                        color="#6d28d9"
                    />
                </Col>
            </Row>

            {/* Active orders */}
            <Card
                title={
                    <Space>
                        <SyncOutlined />
                        <Text strong>Active Orders</Text>
                    </Space>
                }
                extra={
                    <Button type="link" size="small" onClick={() => router.visit("/worker/orders")}>
                        View all <ArrowRightOutlined />
                    </Button>
                }
                style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                styles={{ body: { padding: 0 } }}
            >
                {(activeOrders ?? []).length > 0 ? (
                    <Table
                        columns={columns}
                        dataSource={activeOrders}
                        rowKey="id"
                        pagination={false}
                        size="small"
                        style={{ fontSize: 13 }}
                    />
                ) : (
                    <div style={{ padding: 48 }}>
                        <Empty
                            image={Empty.PRESENTED_IMAGE_SIMPLE}
                            description="No active orders right now"
                        />
                    </div>
                )}
            </Card>
        </WorkerLayout>
    );
}
