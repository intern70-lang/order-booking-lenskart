import React, { useMemo } from 'react';
import { Row, Col, Card, Table, Typography, Space, Avatar, Progress, theme } from 'antd';
import {
    ShoppingCartOutlined, UserOutlined, WalletOutlined,
    TeamOutlined, ClockCircleOutlined, ExclamationCircleOutlined
} from '@ant-design/icons';
import AdminLayout from '@/Layouts/AdminLayout';
import StatsCard from '@/Components/Ui/StatsCard';
import StatusBadge from '@/Components/Ui/StatusBadge';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const { Text } = Typography;

export default function AdminDashboard({ 
    stats, 
    revenueData = [], 
    ordersData = [], 
    orderStatusData = [],
    recentOrders = [],
    topWorkers = [],
    topServices = [] 
}) {
    const { token } = theme.useToken();
    const safe = (v, fallback) => (v === undefined || v === null ? fallback : v);

    // Chart Options
    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: token.colorBgElevated,
                titleColor: token.colorText,
                bodyColor: token.colorTextSecondary,
                borderColor: token.colorBorder,
                borderWidth: 1,
                padding: 12,
                boxPadding: 4,
            }
        },
        scales: {
            x: { grid: { display: false }, ticks: { color: token.colorTextSecondary } },
            y: { grid: { color: token.colorBorderSecondary }, ticks: { color: token.colorTextSecondary } },
        }
    };

    const revenueChartData = useMemo(() => ({
        labels: revenueData.map(d => d.date),
        datasets: [{
            label: 'Revenue',
            data: revenueData.map(d => d.revenue),
            borderColor: token.colorPrimary,
            backgroundColor: `${token.colorPrimary}20`,
            borderWidth: 2,
            tension: 0.4,
            fill: true,
            pointBackgroundColor: token.colorBgContainer,
            pointBorderColor: token.colorPrimary,
            pointBorderWidth: 2,
            pointRadius: 4,
        }]
    }), [revenueData, token]);

    const ordersChartData = useMemo(() => ({
        labels: ordersData.map(d => d.month),
        datasets: [{
            label: 'Orders',
            data: ordersData.map(d => d.count),
            backgroundColor: token.colorPrimary,
            borderRadius: 4,
        }]
    }), [ordersData, token]);

    const statusChartData = useMemo(() => ({
        labels: orderStatusData.map(d => d.type),
        datasets: [{
            data: orderStatusData.map(d => d.value),
            backgroundColor: [
                token.colorInfo, 
                token.colorPrimary, 
                token.colorWarning, 
                token.colorSuccess,
                token.colorError,
                token.colorTextDisabled
            ],
            borderWidth: 0,
        }]
    }), [orderStatusData, token]);

    const recentOrdersCols = [
        { title: 'Order ID', dataIndex: 'id', key: 'id', render: v => <Text style={{ fontFamily: 'monospace', fontSize: 13 }}>#{v}</Text> },
        {
            title: 'Client', dataIndex: 'client', key: 'client', render: v => (
                <Space>
                    <Avatar size={24} style={{ background: token.colorPrimary, fontSize: 12 }}>{v?.[0]}</Avatar>
                    <Text style={{ fontSize: 13, fontWeight: 500 }}>{v}</Text>
                </Space>
            )
        },
        { title: 'Service', dataIndex: 'service', key: 'service', render: v => <Text style={{ fontSize: 13 }}>{v}</Text> },
        { title: 'Amount', dataIndex: 'amount', key: 'amount', render: v => <Text style={{ fontSize: 13, fontWeight: 600 }}>${Number(v).toLocaleString()}</Text> },
        { title: 'Status', dataIndex: 'status', key: 'status', render: v => <StatusBadge status={v} size="small" /> },
    ];

    return (
        <AdminLayout title="Dashboard" breadcrumbs={[{ label: 'Dashboard' }]}>
            
            {/* Stats Row */}
            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={12} sm={12} xl={4}>
                    <StatsCard title="Total Revenue" value={`$${Number(safe(stats?.total_revenue, 0)).toLocaleString()}`} icon={<WalletOutlined />} />
                </Col>
                <Col xs={12} sm={12} xl={4}>
                    <StatsCard title="Total Orders" value={Number(safe(stats?.total_orders, 0)).toLocaleString()} icon={<ShoppingCartOutlined />} />
                </Col>
                <Col xs={12} sm={12} xl={4}>
                    <StatsCard title="Active Clients" value={Number(safe(stats?.active_users, 0)).toLocaleString()} icon={<UserOutlined />} />
                </Col>
                <Col xs={12} sm={12} xl={4}>
                    <StatsCard title="Active Workers" value={Number(safe(stats?.active_workers, 0)).toLocaleString()} icon={<TeamOutlined />} />
                </Col>
                <Col xs={12} sm={12} xl={4}>
                    <StatsCard title="Pending Orders" value={Number(safe(stats?.pending_orders, 0)).toLocaleString()} icon={<ClockCircleOutlined />} />
                </Col>
                <Col xs={12} sm={12} xl={4}>
                    <StatsCard title="Escalations" value={Number(safe(stats?.escalations, 0)).toLocaleString()} icon={<ExclamationCircleOutlined />} />
                </Col>
            </Row>

            {/* Bento Row 1: Charts */}
            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} lg={16}>
                    <Card
                        title={<Text style={{ fontSize: 15, fontWeight: 600 }}>Revenue Overview</Text>}
                        extra={<Text style={{ fontSize: 13, color: token.colorTextSecondary }}>Last 8 months</Text>}
                        styles={{ body: { padding: '16px', height: 280 }, header: { borderBottom: `1px solid ${token.colorBorderSecondary}`, minHeight: 48, padding: '0 20px' } }}
                        style={{ border: `1px solid ${token.colorBorderSecondary}`, borderRadius: 12, boxShadow: token.boxShadowTertiary }}
                    >
                        <Line data={revenueChartData} options={commonOptions} />
                    </Card>
                </Col>
                <Col xs={24} lg={8}>
                    <Card
                        title={<Text style={{ fontSize: 15, fontWeight: 600 }}>Orders by Status</Text>}
                        styles={{ body: { padding: '16px', height: 280, display: 'flex', justifyContent: 'center' }, header: { borderBottom: `1px solid ${token.colorBorderSecondary}`, minHeight: 48, padding: '0 20px' } }}
                        style={{ border: `1px solid ${token.colorBorderSecondary}`, borderRadius: 12, boxShadow: token.boxShadowTertiary }}
                    >
                        <Doughnut data={statusChartData} options={{ ...commonOptions, cutout: '70%', plugins: { legend: { display: true, position: 'right' } } }} />
                    </Card>
                </Col>
            </Row>

            {/* Bento Row 2 */}
            <Row gutter={[16, 16]}>
                <Col xs={24} lg={16}>
                    <Card
                        title={<Text style={{ fontSize: 15, fontWeight: 600 }}>Recent Orders</Text>}
                        extra={<a href="/admin/orders" style={{ fontSize: 13, color: token.colorPrimary }}>View all</a>}
                        styles={{ body: { padding: 0 }, header: { borderBottom: `1px solid ${token.colorBorderSecondary}`, minHeight: 48, padding: '0 20px' } }}
                        style={{ border: `1px solid ${token.colorBorderSecondary}`, borderRadius: 12, boxShadow: token.boxShadowTertiary }}
                    >
                        <Table
                            columns={recentOrdersCols}
                            dataSource={recentOrders}
                            rowKey="id"
                            pagination={false}
                            size="middle"
                        />
                    </Card>

                    <Card
                        title={<Text style={{ fontSize: 15, fontWeight: 600 }}>Orders Volume</Text>}
                        styles={{ body: { padding: '16px', height: 240 }, header: { borderBottom: `1px solid ${token.colorBorderSecondary}`, minHeight: 48, padding: '0 20px' } }}
                        style={{ border: `1px solid ${token.colorBorderSecondary}`, borderRadius: 12, boxShadow: token.boxShadowTertiary, marginTop: 16 }}
                    >
                        <Bar data={ordersChartData} options={commonOptions} />
                    </Card>
                </Col>

                {/* Right column */}
                <Col xs={24} lg={8}>
                    <Row gutter={[16, 16]}>
                        <Col span={24}>
                            <Card
                                title={<Text style={{ fontSize: 15, fontWeight: 600 }}>Top Workers</Text>}
                                styles={{ body: { padding: '12px 20px' }, header: { borderBottom: `1px solid ${token.colorBorderSecondary}`, minHeight: 48, padding: '0 20px' } }}
                                style={{ border: `1px solid ${token.colorBorderSecondary}`, borderRadius: 12, boxShadow: token.boxShadowTertiary }}
                            >
                                {topWorkers?.map((w, i) => (
                                    <div key={i} style={{
                                        display: 'flex', alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '12px 0',
                                        borderBottom: i < topWorkers.length - 1 ? `1px solid ${token.colorBorderSecondary}` : 'none',
                                    }}>
                                        <Space size="middle">
                                            <Avatar size={36} style={{ background: token.colorText, color: token.colorBgContainer }}>{w.name[0]}</Avatar>
                                            <div>
                                                <Text style={{ fontSize: 14, fontWeight: 500, display: 'block' }}>{w.name}</Text>
                                                <Text style={{ fontSize: 12, color: token.colorTextSecondary }}>{w.orders} orders · ⭐ {w.rating}</Text>
                                            </div>
                                        </Space>
                                    </div>
                                ))}
                            </Card>
                        </Col>

                        <Col span={24}>
                            <Card
                                title={<Text style={{ fontSize: 15, fontWeight: 600 }}>Top Services</Text>}
                                styles={{ body: { padding: '16px 20px' }, header: { borderBottom: `1px solid ${token.colorBorderSecondary}`, minHeight: 48, padding: '0 20px' } }}
                                style={{ border: `1px solid ${token.colorBorderSecondary}`, borderRadius: 12, boxShadow: token.boxShadowTertiary }}
                            >
                                {topServices?.map((s, i) => (
                                    <div key={i} style={{ marginBottom: 16 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                            <Text style={{ fontSize: 13, fontWeight: 500 }}>{s.name}</Text>
                                            <Text style={{ fontSize: 13, color: token.colorTextSecondary }}>{s.count} orders</Text>
                                        </div>
                                        <Progress
                                            percent={s.pct}
                                            showInfo={false}
                                            strokeColor={token.colorPrimary}
                                            trailColor={token.colorBgLayout}
                                            size={['100%', 6]}
                                        />
                                    </div>
                                ))}
                            </Card>
                        </Col>
                    </Row>
                </Col>
            </Row>

        </AdminLayout>
    );
}
