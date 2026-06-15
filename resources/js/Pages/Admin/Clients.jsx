import { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Card, Space, Input, Button, Table, Tag, Typography } from 'antd';
import { SearchOutlined, EyeOutlined, WalletOutlined, CreditCardOutlined } from '@ant-design/icons';
import useFlashMessage from '@/Hooks/useFlashMessage';

const { Text } = Typography;

export default function Clients({ clients, filters }) {
    useFlashMessage();
    const [search, setSearch] = useState(filters.search || '');

    const columns = useMemo(() => [
        {
            title: 'Client',
            key: 'user',
            render: (_, row) => (
                <div>
                    <Text style={{ fontSize: 13, fontWeight: 600 }}>{row.user?.name || '-'}</Text>
                    <div>
                        <Text type="secondary" style={{ fontSize: 12 }}>{row.user?.email || '-'}</Text>
                    </div>
                </div>
            ),
        },
        {
            title: 'Credits',
            key: 'credits',
            render: (_, row) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <CreditCardOutlined style={{ color: '#1890ff' }} />
                    <Text strong style={{ color: '#1890ff' }}>{row.credits || 0}</Text>
                </div>
            ),
        },

        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (v) => (
                <Tag color={v === 'active' ? 'green' : 'default'}>
                    {v === 'active' ? 'Active' : 'Inactive'}
                </Tag>
            ),
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, row) => (
                <Button
                    type="primary"
                    icon={<EyeOutlined />}
                    onClick={() => router.visit(`/admin/clients/${row.id}`)}
                >
                    View Details
                </Button>
            ),
        },
    ], []);

    const handleSearch = (value) => {
        router.get('/admin/clients', { search: value }, { replace: true });
    };

    return (
        <AdminLayout title="Clients" breadcrumbs={[{ label: 'Clients' }]}>
            <Head title="Clients" />

            <Card style={{ border: '1px solid #f0f0f0', borderRadius: 10 }} styles={{ body: { padding: 20 } }}>
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 14, fontWeight: 600 }}>Manage Clients</Text>
                    <Input.Search
                        placeholder="Search clients..."
                        defaultValue={search}
                        onSearch={handleSearch}
                        style={{ width: 250 }}
                    />
                </Space>
            </Card>

            <Card style={{ marginTop: 16, border: '1px solid #f0f0f0', borderRadius: 10 }}>
                <Table
                    columns={columns}
                    dataSource={clients.data}
                    rowKey="id"
                    pagination={{
                        current: clients.currentPage,
                        pageSize: clients.perPage,
                        total: clients.total,
                        onChange: (page) => {
                            router.get('/admin/clients', { ...filters, page }, { replace: true });
                        },
                    }}
                />
            </Card>
        </AdminLayout>
    );
}