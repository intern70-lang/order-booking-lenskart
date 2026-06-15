import { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Card, Space, Input, Button, Table, Tag, Typography, Select } from 'antd';
import { SearchOutlined, EyeOutlined } from '@ant-design/icons';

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

export default function Orders({ orders, filters }) {
    const [search, setSearch] = useState(filters.search || '');

    const columns = useMemo(() => [
        {
            title: 'Order ID',
            dataIndex: 'id',
            key: 'id',
            render: (id) => <Text strong>#{id}</Text>,
        },
        {
            title: 'Client',
            key: 'client',
            render: (_, row) => (
                <div>
                    <Text style={{ fontSize: 13, fontWeight: 600 }}>{row.client?.name || '-'}</Text>
                    <div>
                        <Text type="secondary" style={{ fontSize: 12 }}>{row.client?.email || '-'}</Text>
                    </div>
                </div>
            ),
        },
        {
            title: 'Service',
            key: 'service',
            render: (_, row) => (
                <Text>{row.service?.name || '-'}</Text>
            ),
        },
        {
            title: 'Category',
            key: 'category',
            render: (_, row) => (
                <Tag>{row.category?.name || '-'}</Tag>
            ),
        },
        {
            title: 'Worker',
            key: 'assigned_worker',
            render: (_, row) => (
                <Text>{row.assigned_worker?.name || <Text type="secondary">Unassigned</Text>}</Text>
            ),
        },
        {
            title: 'Amount',
            dataIndex: 'total_amount',
            key: 'total_amount',
            render: (amount) => (
                <Text strong>${Number(amount || 0).toFixed(2)}</Text>
            ),
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={statusColors[status] || 'default'}>
                    {status || 'unknown'}
                </Tag>
            ),
        },
        {
            title: 'Date',
            dataIndex: 'created_at',
            key: 'created_at',
            render: (date) => (
                <Text type="secondary">{new Date(date).toLocaleDateString()}</Text>
            ),
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, row) => (
                <Button
                    type="primary"
                    icon={<EyeOutlined />}
                    onClick={() => router.visit(`/admin/orders/${row.id}`)}
                >
                    View Details
                </Button>
            ),
        },
    ], []);

    const handleSearch = (value) => {
        router.get('/admin/orders', { search: value }, { replace: true });
    };

    const handleStatusFilter = (value) => {
        router.get('/admin/orders', { status: value }, { replace: true });
    };

    return (
        <AdminLayout title="Orders" breadcrumbs={[{ label: 'Orders' }]}>
            <Head title="Orders" />

            <Card style={{ marginTop: 16, border: '1px solid #f0f0f0', borderRadius: 10 }}>
                <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
                    <Text style={{ fontSize: 18, fontWeight: 600 }}>Manage Orders</Text>
                    <Space>
                        <Select
                            placeholder="Filter by Status"
                            allowClear
                            style={{ width: 150 }}
                            value={filters.status}
                            onChange={handleStatusFilter}
                            options={[
                                { value: 'pending', label: 'Pending' },
                                { value: 'active', label: 'Active' },
                                { value: 'in_progress', label: 'In Progress' },
                                { value: 'submitted', label: 'Submitted' },
                                { value: 'revision_requested', label: 'Revision Requested' },
                                { value: 'completed', label: 'Completed' },
                                { value: 'cancelled', label: 'Cancelled' },
                            ]}
                        />
                        <Input.Search
                            placeholder="Search orders..."
                            defaultValue={search}
                            onSearch={handleSearch}
                            style={{ width: 250 }}
                        />
                    </Space>
                </Space>

                <Table
                    columns={columns}
                    dataSource={orders.data}
                    rowKey="id"
                    pagination={{
                        current: orders.currentPage,
                        pageSize: orders.perPage,
                        total: orders.total,
                        onChange: (page) => {
                            router.get('/admin/orders', { ...filters, page }, { replace: true });
                        },
                    }}
                />
            </Card>
        </AdminLayout>
    );
}
