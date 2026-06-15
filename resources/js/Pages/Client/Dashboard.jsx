import { Head, router } from "@inertiajs/react";
import ClientLayout from "@/Layouts/ClientLayout";
import StatsCard from "@/Components/UI/StatsCard";
import StatusBadge from "@/Components/UI/StatusBadge";
import { Row, Col, Card, Table, Typography, Space, Button, Empty } from "antd";
import {
    WalletOutlined, ShoppingCartOutlined,
    CheckCircleOutlined, SyncOutlined, ArrowRightOutlined,
} from "@ant-design/icons";

const { Text } = Typography;

export default function Dashboard({ stats, recentOrders }) {
    const orderColumns = [
        {
            title: "Order",
            key: "id",
            render: (_, row) => (
                <div>
                    <Text strong style={{ fontSize: 13 }}>#{row.id}</Text>
                    <div><Text style={{ fontSize: 12, color: "#888" }}>{row.service_name ?? "—"}</Text></div>
                </div>
            ),
        },
        {
            title: "Status",
            dataIndex: "status",
            key: "status",
            render: (s) => <StatusBadge status={s} size="small" />,
        },
        {
            title: "Credits",
            dataIndex: "credits_used",
            key: "credits_used",
            render: (v) => (
                <Text style={{ fontWeight: 600, color: "#6d28d9" }}>{(v ?? 0).toLocaleString()}</Text>
            ),
        },
        {
            title: "Date",
            dataIndex: "created_at",
            key: "created_at",
            render: (d) => <Text style={{ fontSize: 12, color: "#888" }}>{d ? new Date(d).toLocaleDateString() : "—"}</Text>,
        },
        {
            key: "action",
            render: (_, row) => (
                <Button type="link" size="small" onClick={() => router.visit(`/client/orders/${row.id}`)}>
                    View
                </Button>
            ),
        },
    ];

    return (
        <ClientLayout title="Dashboard" breadcrumbs={[{ label: "Dashboard" }]}>
            <Head title="Dashboard" />

            {/* Stats */}
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={12} sm={6}>
                    <StatsCard
                        title="Credit Balance"
                        value={(stats.credits ?? 0).toLocaleString()}
                        icon={<WalletOutlined />}
                        color="#6d28d9"
                    />
                </Col>
                <Col xs={12} sm={6}>
                    <StatsCard
                        title="Total Orders"
                        value={stats.total_orders ?? 0}
                        icon={<ShoppingCartOutlined />}
                        color="#2563eb"
                    />
                </Col>
                <Col xs={12} sm={6}>
                    <StatsCard
                        title="Active Orders"
                        value={stats.active_orders ?? 0}
                        icon={<SyncOutlined />}
                        color="#d97706"
                    />
                </Col>
                <Col xs={12} sm={6}>
                    <StatsCard
                        title="Completed"
                        value={stats.completed_orders ?? 0}
                        icon={<CheckCircleOutlined />}
                        color="#16a34a"
                    />
                </Col>
            </Row>

            <Row gutter={[16, 16]}>
                {/* Recent Orders */}
                <Col xs={24} lg={16}>
                    <Card
                        title={<Text strong>Recent Orders</Text>}
                        extra={
                            <Button type="link" size="small" onClick={() => router.visit("/client/orders")}>
                                View all <ArrowRightOutlined />
                            </Button>
                        }
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                        styles={{ body: { padding: 15 } }}
                    >
                        {(recentOrders ?? []).length > 0 ? (
                            <Table
                                columns={orderColumns}
                                dataSource={recentOrders}
                                rowKey="id"
                                pagination={false}
                                size="small"
                                style={{ fontSize: 13 }}
                            />
                        ) : (
                            <div style={{ padding: 40 }}>
                                <Empty
                                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                                    description="No orders yet"
                                >
                                    <Button
                                        type="primary"
                                        style={{ background: "#1e1b4b", borderColor: "#1e1b4b" }}
                                        onClick={() => router.visit("/client/services")}
                                    >
                                        Browse Services
                                    </Button>
                                </Empty>
                            </div>
                        )}
                    </Card>
                </Col>

                {/* Quick actions */}
                <Col xs={24} lg={8}>
                    <Card
                        title={<Text strong>Quick Actions</Text>}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                    >
                        <Space direction="vertical" style={{ width: "100%" }} size={12}>
                            <Button
                                block
                                type="primary"
                                size="large"
                                icon={<ArrowRightOutlined />}
                                style={{ background: "#1e1b4b", borderColor: "#1e1b4b", textAlign: "left" }}
                                onClick={() => router.visit("/client/services")}
                            >
                                Browse Services
                            </Button>
                            <Button
                                block
                                size="large"
                                icon={<ShoppingCartOutlined />}
                                style={{ textAlign: "left" }}
                                onClick={() => router.visit("/client/orders")}
                            >
                                My Orders
                            </Button>
                            <Button
                                block
                                size="large"
                                icon={<WalletOutlined />}
                                style={{ textAlign: "left" }}
                                onClick={() => router.visit("/client/wallet")}
                            >
                                My Wallet
                            </Button>
                        </Space>
                    </Card>

                    {/* Wallet summary card */}
                    <Card
                        style={{ border: "1px solid #ede9fe", borderRadius: 10, marginTop: 16, background: "#faf5ff" }}
                        styles={{ body: { padding: "16px 20px" } }}
                    >
                        <Text style={{ fontSize: 12, color: "#7c3aed", fontWeight: 500, textTransform: "uppercase" }}>
                            Credit Balance
                        </Text>
                        <div style={{ marginTop: 8 }}>
                            <Text style={{ fontSize: 28, fontWeight: 700, color: "#6d28d9" }}>
                                {(stats.credits ?? 0).toLocaleString()}
                            </Text>
                            <Text style={{ fontSize: 13, color: "#a78bfa", marginLeft: 6 }}>credits</Text>
                        </div>
                        <Button
                            type="link"
                            size="small"
                            style={{ color: "#7c3aed", padding: 0, marginTop: 4 }}
                            onClick={() => router.visit("/client/wallet")}
                        >
                            View wallet →
                        </Button>
                    </Card>
                </Col>
            </Row>
        </ClientLayout>
    );
}
