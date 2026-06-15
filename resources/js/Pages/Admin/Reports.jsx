import { Head } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import StatsCard from "@/Components/UI/StatsCard";
import LineChartCard from "@/Components/Charts/LineChart";
import { Row, Col, Card, Table, Typography, Space, Tag } from "antd";
import {
    WalletOutlined,
    ShoppingCartOutlined,
    CheckCircleOutlined,
    TeamOutlined,
    BarChartOutlined,
} from "@ant-design/icons";

const { Text } = Typography;

export default function Reports({ stats, revenueChart, ordersChart, topServices, topClients }) {
    const topServicesColumns = [
        {
            title: "#",
            key: "rank",
            width: 50,
            render: (_, __, i) => (
                <Text style={{ color: "#999", fontSize: 13 }}>{i + 1}</Text>
            ),
        },
        {
            title: "Service",
            dataIndex: "name",
            key: "name",
            render: (name) => <Text strong style={{ fontSize: 13 }}>{name}</Text>,
        },
        {
            title: "Orders",
            dataIndex: "count",
            key: "count",
            render: (count) => <Tag color="blue">{count}</Tag>,
        },
    ];

    const topClientsColumns = [
        {
            title: "#",
            key: "rank",
            width: 50,
            render: (_, __, i) => (
                <Text style={{ color: "#999", fontSize: 13 }}>{i + 1}</Text>
            ),
        },
        {
            title: "Client",
            dataIndex: "name",
            key: "name",
            render: (name) => <Text strong style={{ fontSize: 13 }}>{name}</Text>,
        },
        {
            title: "Credits Spent",
            dataIndex: "total_spent",
            key: "total_spent",
            render: (v) => (
                <Text style={{ fontWeight: 600, color: "#dc2626" }}>
                    {Number(v ?? 0).toLocaleString()}
                </Text>
            ),
        },
    ];

    return (
        <AdminLayout
            title="Reports"
            breadcrumbs={[{ label: "Reports" }]}
        >
            <Head title="Reports" />

            {/* Stats row */}
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={12} lg={6}>
                    <StatsCard
                        title="Total Credits Spent"
                        value={(stats.total_credits_spent ?? 0).toLocaleString()}
                        icon={<WalletOutlined />}
                        color="#dc2626"
                    />
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <StatsCard
                        title="Total Orders"
                        value={(stats.total_orders ?? 0).toLocaleString()}
                        icon={<ShoppingCartOutlined />}
                        color="#2563eb"
                    />
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <StatsCard
                        title="Completed Orders"
                        value={(stats.completed_orders ?? 0).toLocaleString()}
                        icon={<CheckCircleOutlined />}
                        color="#16a34a"
                    />
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <StatsCard
                        title="Avg Credits / Order"
                        value={(stats.avg_credits_per_order ?? 0).toLocaleString()}
                        icon={<BarChartOutlined />}
                        color="#7c3aed"
                    />
                </Col>
            </Row>

            {/* Charts */}
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} lg={12}>
                    <LineChartCard
                        title="Credits Spent (last 8 months)"
                        data={revenueChart ?? []}
                        xKey="month"
                        yKey="credits"
                    />
                </Col>
                <Col xs={24} lg={12}>
                    <LineChartCard
                        title="Orders Placed (last 8 months)"
                        data={ordersChart ?? []}
                        xKey="month"
                        yKey="count"
                    />
                </Col>
            </Row>

            {/* Tables */}
            <Row gutter={[16, 16]}>
                <Col xs={24} lg={12}>
                    <Card
                        title={
                            <Space>
                                <BarChartOutlined />
                                <Text strong>Top Services</Text>
                            </Space>
                        }
                        styles={{ body: { padding: 0 } }}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                    >
                        <Table
                            columns={topServicesColumns}
                            dataSource={topServices ?? []}
                            rowKey="name"
                            pagination={false}
                            size="small"
                            style={{ fontSize: 13 }}
                        />
                    </Card>
                </Col>

                <Col xs={24} lg={12}>
                    <Card
                        title={
                            <Space>
                                <TeamOutlined />
                                <Text strong>Top Clients by Credits Spent</Text>
                            </Space>
                        }
                        styles={{ body: { padding: 0 } }}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                    >
                        <Table
                            columns={topClientsColumns}
                            dataSource={topClients ?? []}
                            rowKey="name"
                            pagination={false}
                            size="small"
                            style={{ fontSize: 13 }}
                        />
                    </Card>
                </Col>
            </Row>
        </AdminLayout>
    );
}
