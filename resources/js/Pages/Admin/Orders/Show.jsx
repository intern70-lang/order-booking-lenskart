import { useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Card, Row, Col, Tag, Table, Typography, Space, Button, Descriptions, Divider, Select, message } from 'antd';
import { ArrowLeftOutlined, UserOutlined, ShopOutlined, CreditCardOutlined, DollarOutlined, FileTextOutlined, CheckCircleOutlined } from '@ant-design/icons';

const { Text } = Typography;

const statusColors = {
    pending: 'orange',
    active: 'blue',
    in_progress: 'cyan',
    submitted: 'purple',
    revision_requested: 'magenta',
    completed: 'green',
    cancelled: 'red',
};

export default function OrderShow({ order, fieldValues, deliverables, workers }) {
    const statusOptions = [
        { value: 'pending', label: 'Pending' },
        { value: 'active', label: 'Active' },
        { value: 'in_progress', label: 'In Progress' },
        { value: 'submitted', label: 'Submitted' },
        { value: 'revision_requested', label: 'Revision Requested' },
        { value: 'completed', label: 'Completed' },
        { value: 'cancelled', label: 'Cancelled' },
    ];

    const fieldValueColumns = useMemo(() => [
        {
            title: 'Field',
            dataIndex: 'field_label',
            key: 'field_label',
            render: (label) => <Text strong>{label}</Text>,
        },
        {
            title: 'Value',
            dataIndex: 'field_value',
            key: 'field_value',
        },
    ], []);

    const deliverableColumns = useMemo(() => [
        {
            title: 'Title',
            dataIndex: 'title',
            key: 'title',
            render: (title, row) => (
                <div>
                    <Text strong>{title}</Text>
                    {row.file_type && (
                        <Tag style={{ marginLeft: 8 }}>{row.file_type}</Tag>
                    )}
                </div>
            ),
        },
        {
            title: 'Description',
            dataIndex: 'description',
            key: 'description',
            render: (desc) => <Text type="secondary">{desc || '-'}</Text>,
        },
        {
            title: 'Date',
            dataIndex: 'created_at',
            key: 'created_at',
            render: (date) => new Date(date).toLocaleDateString(),
        },
    ], []);

    const handleAssignWorker = (workerId) => {
        router.post(`/admin/orders/${order.id}/assign`, { worker_id: workerId }, {
            onSuccess: () => message.success('Worker assigned successfully'),
            onError: () => message.error('Failed to assign worker'),
        });
    };

    return (
        <AdminLayout
            title={
                <Space>
                    <Button
                        type="default"
                        onClick={() => router.visit('/admin/orders')}
                    >
                        <ArrowLeftOutlined />
                    </Button>
                    <Text style={{ fontSize: '20px' }}>Order Details</Text>
                </Space>
            }
            breadcrumbs={[
                { label: 'Orders', href: '/admin/orders' },
                { label: `Order #${order.id}` },
            ]}
        >
            <Head title="Order Details" />

            <Row gutter={[16, 24]}>
                {/* Order Overview */}
                <Col xs={24} md={12}>
                    <Card title={<Space><ShopOutlined /> Order Overview</Space>}>
                        <Descriptions column={1} size="small">
                            <Descriptions.Item label="Order ID">
                                <Text strong>#{order.id}</Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Status">
                                <Tag color={statusColors[order.status] || 'default'}>
                                    {order.status}
                                </Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Total Amount">
                                <Text strong style={{ color: '#52c41a' }}>
                                    ${Number(order.total_amount || 0).toFixed(2)}
                                </Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Credits Used">
                                <Text>{order.credits_used || 0}</Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Order Date">
                                {new Date(order.created_at).toLocaleDateString()}
                            </Descriptions.Item>
                            <Descriptions.Item label="Completed At">
                                {order.completed_at ? new Date(order.completed_at).toLocaleDateString() : '-'}
                            </Descriptions.Item>
                        </Descriptions>
                    </Card>
                </Col>

                {/* Service Details */}
                <Col xs={24} md={12}>
                    <Card title={<Space><FileTextOutlined /> Service Details</Space>}>
                        <Descriptions column={1} size="small">
                            <Descriptions.Item label="Service">
                                <Text strong>{order.service?.name || '-'}</Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Category">
                                <Tag>{order.category?.name || '-'}</Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Description">
                                <Text type="secondary">
                                    {order.service?.description || '-'}
                                </Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Base Credit Cost">
                                <Text strong style={{ color: '#1890ff' }}>
                                    {order.service?.base_credit_cost || 0}
                                </Text>
                            </Descriptions.Item>
                        </Descriptions>
                    </Card>
                </Col>

                {/* Client Details */}
                <Col xs={24} md={12}>
                    <Card
                        title={
                            <Space>
                                <UserOutlined /> Client Details
                                <Button
                                    type="link"
                                    size="small"
                                    onClick={() => router.visit(`/admin/clients/${order.client?.id}`)}
                                >
                                    View Client
                                </Button>
                            </Space>
                        }
                    >
                        <Descriptions column={1} size="small">
                            <Descriptions.Item label="Name">
                                <Text strong>{order.client?.name || '-'}</Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Email">
                                <Text type="secondary">{order.client?.email || '-'}</Text>
                            </Descriptions.Item>
                        </Descriptions>
                    </Card>
                </Col>

                {/* Assigned Worker */}
                <Col xs={24} md={12}>
                    <Card
                        title={
                            <Space>
                                <UserOutlined /> Assigned Worker
                            </Space>
                        }
                    >
                        {order.assigned_worker ? (
                            <Descriptions column={1} size="small">
                                <Descriptions.Item label="Worker">
                                    <Text strong>{order.assigned_worker.name}</Text>
                                </Descriptions.Item>
                                <Descriptions.Item label="Email">
                                    <Text type="secondary">
                                        {order.assigned_worker.email || '-'}
                                    </Text>
                                </Descriptions.Item>
                                <Descriptions.Item label="Phone">
                                    <Text type="secondary">
                                        {order.assigned_worker.phone || '-'}
                                    </Text>
                                </Descriptions.Item>
                            </Descriptions>
                        ) : (
                            <Space direction="vertical" style={{ width: '100%' }}>
                                <Text type="secondary">No worker assigned yet</Text>
                                <Select
                                    placeholder="Assign a worker..."
                                    style={{ width: '100%' }}
                                    onChange={handleAssignWorker}
                                    options={workers?.map(w => ({
                                        value: w.id,
                                        label: w.user?.name || 'Unknown',
                                    })) || []}
                                />
                            </Space>
                        )}
                    </Card>
                </Col>

                {/* Order Form Values */}
                <Col xs={24}>
                    <Card title={<Space><FileTextOutlined /> Selected Options / Form Values</Space>}>
                        {fieldValues && fieldValues.length > 0 ? (
                            <Table
                                columns={fieldValueColumns}
                                dataSource={fieldValues}
                                rowKey="id"
                                pagination={false}
                                size="small"
                            />
                        ) : (
                            <Text type="secondary">No form values submitted</Text>
                        )}
                    </Card>
                </Col>

                {/* Deliverables */}
                <Col xs={24}>
                    <Card title={<Space><CheckCircleOutlined /> Project Deliverables & Assets</Space>}>
                        {deliverables && deliverables.length > 0 ? (
                            <Table
                                columns={deliverableColumns}
                                dataSource={deliverables}
                                rowKey="id"
                                pagination={false}
                                size="small"
                            />
                        ) : (
                            <Text type="secondary">No deliverables submitted yet</Text>
                        )}
                    </Card>
                </Col>

                {/* Internal Notes */}
                {order.internal_notes && (
                    <Col xs={24}>
                        <Card title={<Space><FileTextOutlined /> Internal Notes</Space>}>
                            <Text>{order.internal_notes}</Text>
                        </Card>
                    </Col>
                )}
            </Row>
        </AdminLayout>
    );
}
