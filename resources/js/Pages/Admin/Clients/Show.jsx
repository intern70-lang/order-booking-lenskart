import { useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Card, Row, Col, Tag, Table, Typography, Space, Descriptions, Button } from 'antd';
import { CreditCardOutlined, ShopOutlined, HistoryOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import useFlashMessage from '@/Hooks/useFlashMessage';

const { Text } = Typography;

export default function ClientShow({ client, orders, transactions }) {
    useFlashMessage();
    const orderColumns = useMemo(() => [
        {
            title: 'Order ID',
            dataIndex: 'id',
            key: 'id',
            render: (id) => <Text strong>#{id}</Text>,
        },
        {
            title: 'Service',
            dataIndex: ['service', 'name'],
            key: 'service',
        },
        {
            title: 'Category',
            dataIndex: ['category', 'name'],
            key: 'category',
        },
        {
            title: 'Amount',
            dataIndex: 'total_amount',
            key: 'total_amount',
            render: (amount) => `$${Number(amount || 0).toFixed(2)}`,
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                const colors = {
                    pending: 'orange',
                    active: 'blue',
                    completed: 'green',
                    cancelled: 'red',
                };
                return <Tag color={colors[status] || 'default'}>{status}</Tag>;
            },
        },
        {
            title: 'Date',
            dataIndex: 'created_at',
            key: 'created_at',
            render: (date) => new Date(date).toLocaleDateString(),
        },
    ], []);

    const transactionColumns = useMemo(() => [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
        },
        {
            title: 'Type',
            dataIndex: 'type',
            key: 'type',
            render: (type) => (
                <Tag color={type === 'credit' ? 'green' : 'red'}>
                    {type}
                </Tag>
            ),
        },
        {
            title: 'Amount',
            dataIndex: 'amount',
            key: 'amount',
            render: (amount) => (
                <Text strong style={{ color: amount > 0 ? '#52c41a' : '#ff4d4f' }}>
                    {amount > 0 ? '+' : ''}${Number(amount || 0).toFixed(2)}
                </Text>
            ),
        },
        {
            title: 'Description',
            dataIndex: 'description',
            key: 'description',
        },
        {
            title: 'Date',
            dataIndex: 'created_at',
            key: 'created_at',
            render: (date) => new Date(date).toLocaleDateString(),
        },
    ], []);

    return (
        <AdminLayout
            title={<>
                <Button
                    color="default" variant="solid"
                    icon={<ArrowLeftOutlined />}
                    onClick={() => window.history.back()}
                    style={{ marginBottom: 16 }}
                >
                </Button>
                <Text style={{ fontSize: '20px', marginLeft: '10px' }}>Client Details</Text>
            </>}
            breadcrumbs={[
                { label: 'Clients', href: '/admin/clients' },
                { label: 'Client Details' },
            ]}
        >
            <Head title="Client Details" />

            <Row gutter={[16, 24]} className="mb-4">
                <Col xs={24} md={8}>
                    <Card style={{ height: '100%' }}>
                        <Space direction="vertical" style={{ width: '100%' }}>
                            <div className="flex justify-between items-center">
                                <Text style={{ fontSize: 16, fontWeight: 600 }}>
                                    {client.user?.name || 'Unknown'}
                                </Text>
                                <Tag color={client.status === 'active' ? 'green' : 'default'}>
                                    {client.status}
                                </Tag>
                            </div>
                            <Text type="secondary">{client.user?.email}</Text>

                        </Space>
                    </Card>
                </Col>

                <Col xs={24} md={8}>
                    <Card style={{ height: '100%' }}>
                        <Space direction="vertical" style={{ width: '100%' }}>
                            <Space>
                                <CreditCardOutlined style={{ fontSize: 20, color: '#1890ff' }} />
                                <Text>Credits</Text>
                            </Space>
                            <Text style={{ fontSize: 24, fontWeight: 600, color: '#1890ff' }}>
                                {client.credits || 0}
                            </Text>
                        </Space>
                    </Card>
                </Col>


                <Col xs={24} lg={12}>
                    <Card title={<Space><ShopOutlined /> Order History</Space>}>
                        <Table
                            columns={orderColumns}
                            dataSource={orders}
                            rowKey="id"
                            pagination={false}
                            size="small"
                        />
                    </Card>
                </Col>

                <Col xs={24} lg={12}>
                    <Card title={<Space><HistoryOutlined /> Transaction History</Space>}>
                        <Table
                            columns={transactionColumns}
                            dataSource={transactions}
                            rowKey="id"
                            pagination={false}
                            size="small"
                        />
                    </Card>
                </Col>
            </Row>

        </AdminLayout>
    );
}
