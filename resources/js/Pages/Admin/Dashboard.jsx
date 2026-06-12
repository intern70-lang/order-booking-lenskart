import { Row, Col, Card, Table, Typography, Space, Avatar, Tag, Progress } from 'antd';
import {
    ShoppingCartOutlined, UserOutlined, WalletOutlined,
    TeamOutlined, ArrowUpOutlined, ClockCircleOutlined
} from '@ant-design/icons';
import AdminLayout from '@/Layouts/AdminLayout';
import StatsCard from '@/Components/Ui/StatsCard';
import StatusBadge from '@/Components/Ui/StatusBadge';
import LineChartCard from '@/Components/Charts/LineChart';


const { Text } = Typography;

// --- Inline chart configs ---
function RevenueChart({ data }) {
    const config = {
        data: data || MOCK_REVENUE,
        xField: 'date',
        yField: 'revenue',
        smooth: true,
        height: 220,
        autoFit: true,
        axis: { x: { labelFontSize: 11 }, y: { labelFontSize: 11 } },
        line: { style: { stroke: '#0a0a0a', lineWidth: 2 } },
        area: { style: { fill: 'l(270) 0:#fff 1:#0a0a0a10' } },
        tooltip: { channel: 'y', valueFormatter: v => `$${v?.toLocaleString()}` },
        theme: 'light',
    };
    return <Line {...config} />;
}

function OrdersChart({ data }) {
    const config = {
        data: data || MOCK_ORDERS,
        xField: 'month',
        yField: 'count',
        height: 220,
        autoFit: true,
        columnStyle: { radius: [4, 4, 0, 0], fill: '#0a0a0a' },
        axis: { x: { labelFontSize: 11 }, y: { labelFontSize: 11 } },
        theme: 'light',
    };
    return <Column {...config} />;
}

// Mock data
const MOCK_REVENUE = [
    { date: 'Jan', revenue: 12400 }, { date: 'Feb', revenue: 18200 },
    { date: 'Mar', revenue: 15800 }, { date: 'Apr', revenue: 22100 },
    { date: 'May', revenue: 19600 }, { date: 'Jun', revenue: 28400 },
    { date: 'Jul', revenue: 31200 }, { date: 'Aug', revenue: 27800 },
];

const MOCK_ORDERS = [
    { month: 'Jan', count: 42 }, { month: 'Feb', count: 68 },
    { month: 'Mar', count: 55 }, { month: 'Apr', count: 89 },
    { month: 'May', count: 74 }, { month: 'Jun', count: 103 },
    { month: 'Jul', count: 118 }, { month: 'Aug', count: 96 },
];

const RECENT_ORDERS_COLS = [
    { title: 'Order', dataIndex: 'id', key: 'id', render: v => <Text style={{ fontFamily: 'monospace', fontSize: 12 }}>#{v}</Text> },
    {
        title: 'Client', dataIndex: 'client', key: 'client', render: v => (
            <Space>
                <Avatar size={22} style={{ background: '#0a0a0a', fontSize: 10 }}>{v[0]}</Avatar>
                <Text style={{ fontSize: 12 }}>{v}</Text>
            </Space>
        )
    },
    { title: 'Service', dataIndex: 'service', key: 'service', render: v => <Text style={{ fontSize: 12 }}>{v}</Text> },
    { title: 'Status', dataIndex: 'status', key: 'status', render: v => <StatusBadge status={v} size="small" /> },
    { title: 'Amount', dataIndex: 'amount', key: 'amount', render: v => <Text style={{ fontSize: 12, fontWeight: 600 }}>${v}</Text> },
];

const RECENT_ORDERS = [];

const TOP_WORKERS = [];

const TOP_SERVICES = [];



export default function AdminDashboard({ stats, revenueData, ordersData }) {
    const safe = (v, fallback) => (v === undefined || v === null ? fallback : v);

    return (
        <AdminLayout title="Dashboard" breadcrumbs={[{ label: 'Dashboard' }]}>

            {/* Stats Row (DB-backed) */}
            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} xl={6}>
                    <StatsCard
                        title="Total Revenue"
                        value={`$${Number(safe(stats?.total_revenue, 0)).toLocaleString()}`}
                        icon={<WalletOutlined />}
                    />
                </Col>
                <Col xs={24} sm={12} xl={6}>
                    <StatsCard
                        title="Total Orders"
                        value={Number(safe(stats?.total_orders, 0)).toLocaleString()}
                        icon={<ShoppingCartOutlined />}
                    />
                </Col>
                <Col xs={24} sm={12} xl={6}>
                    <StatsCard
                        title="Active Users"
                        value={Number(safe(stats?.active_users, 0)).toLocaleString()}
                        icon={<UserOutlined />}
                    />
                </Col>
                <Col xs={24} sm={12} xl={6}>
                    <StatsCard
                        title="Active Workers"
                        value={Number(safe(stats?.active_workers, 0)).toLocaleString()}
                        icon={<TeamOutlined />}
                    />
                </Col>
            </Row>

            {/* Bento Row 1: Charts */}
            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} lg={14}>
                    <Card
                        title={<Text style={{ fontSize: 14, fontWeight: 600 }}>Revenue Overview</Text>}
                        extra={<Text style={{ fontSize: 12, color: '#888' }}>Last 8 months</Text>}
                        styles={{ body: { padding: '0 16px 16px' }, header: { borderBottom: '1px solid #f5f5f5', minHeight: 48, padding: '0 20px' } }}
                        style={{ border: '1px solid #f0f0f0', borderRadius: 10 }}
                    >
                        <LineChartCard
                            title="Revenue Overview"
                            data={revenueData}
                            xKey="date"
                            yKey="revenue"
                        />
                    </Card>
                </Col>
                <Col xs={24} lg={10}>
                    <Card
                        title={<Text style={{ fontSize: 14, fontWeight: 600 }}>Orders Volume</Text>}
                        extra={<Text style={{ fontSize: 12, color: '#888' }}>Monthly</Text>}
                        styles={{ body: { padding: '0 16px 16px' }, header: { borderBottom: '1px solid #f5f5f5', minHeight: 48, padding: '0 20px' } }}
                        style={{ border: '1px solid #f0f0f0', borderRadius: 10 }}
                    >
                        {/* <OrdersChart data={ordersData} /> */}
                    </Card>
                </Col>
            </Row>

            {/* Bento Row 2 */}
            <Row gutter={[16, 16]}>
                {/* Recent Orders */}
                <Col xs={24} lg={14}>
                    <Card
                        title={<Text style={{ fontSize: 14, fontWeight: 600 }}>Recent Orders</Text>}
                        extra={<a href="/admin/orders" style={{ fontSize: 12, color: '#888' }}>View all →</a>}
                        styles={{ body: { padding: 0 }, header: { borderBottom: '1px solid #f5f5f5', minHeight: 48, padding: '0 20px' } }}
                        style={{ border: '1px solid #f0f0f0', borderRadius: 10 }}
                    >
                        <Table
                            columns={RECENT_ORDERS_COLS}
                            dataSource={RECENT_ORDERS}
                            rowKey="id"
                            pagination={false}
                            size="small"
                            style={{ fontSize: 12 }}
                        />
                    </Card>
                </Col>

                {/* Right column */}
                <Col xs={24} lg={10}>
                    <Row gutter={[16, 16]}>
                        {/* Top Workers */}
                        <Col span={24}>
                            <Card
                                title={<Text style={{ fontSize: 14, fontWeight: 600 }}>Top Workers</Text>}
                                styles={{ body: { padding: '8px 20px 16px' }, header: { borderBottom: '1px solid #f5f5f5', minHeight: 48, padding: '0 20px' } }}
                                style={{ border: '1px solid #f0f0f0', borderRadius: 10 }}
                            >
                                {TOP_WORKERS.map((w, i) => (
                                    <div key={i} style={{
                                        display: 'flex', alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '8px 0',
                                        borderBottom: i < TOP_WORKERS.length - 1 ? '1px solid #f8f8f8' : 'none',
                                    }}>
                                        <Space>
                                            <Avatar size={28} style={{ background: '#0a0a0a', fontSize: 11 }}>{w.name[0]}</Avatar>
                                            <div>
                                                <Text style={{ fontSize: 12, fontWeight: 500, display: 'block' }}>{w.name}</Text>
                                                <Text style={{ fontSize: 11, color: '#aaa' }}>{w.orders} orders · ⭐ {w.rating}</Text>
                                            </div>
                                        </Space>
                                        <Text style={{ fontSize: 12, fontWeight: 600, color: '#0a0a0a' }}>{w.earnings}</Text>
                                    </div>
                                ))}
                            </Card>
                        </Col>

                        {/* Top Services */}
                        <Col span={24}>
                            <Card
                                title={<Text style={{ fontSize: 14, fontWeight: 600 }}>Top Services</Text>}
                                styles={{ body: { padding: '8px 20px 16px' }, header: { borderBottom: '1px solid #f5f5f5', minHeight: 48, padding: '0 20px' } }}
                                style={{ border: '1px solid #f0f0f0', borderRadius: 10 }}
                            >
                                {TOP_SERVICES.map((s, i) => (
                                    <div key={i} style={{ marginBottom: 12 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                            <Text style={{ fontSize: 12 }}>{s.name}</Text>
                                            <Text style={{ fontSize: 12, color: '#888' }}>{s.count} orders</Text>
                                        </div>
                                        <Progress
                                            percent={s.pct}
                                            showInfo={false}
                                            strokeColor="#0a0a0a"
                                            trailColor="#f5f5f5"
                                            size={['100%', 4]}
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
