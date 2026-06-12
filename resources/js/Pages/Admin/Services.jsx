import { useMemo, useState } from "react";
import { router, usePage } from "@inertiajs/react";
import { Button, Card, Space, Table, Typography, Popconfirm, Tag } from "antd";
import { PlusOutlined, DeleteOutlined, EditOutlined } from "@ant-design/icons";
import AdminLayout from "../../Layouts/AdminLayout";
import ServiceModal from "../../Components/UI/ServiceModal";
import useFlashMessage from "../../Hooks/useFlashMessage";

const { Text } = Typography;

export default function AdminServicesIndex() {
    useFlashMessage();

    const { props } = usePage();
    const services = props?.services?.data || [];
    const total = props?.services?.total || 0;
    const categories = props?.categories || [];

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [processing, setProcessing] = useState(false);

    const formatPrice = (value) => {
        if (value == null) return "₹0.00";
        return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);
    };

    const getCategoryName = (categoryId) => {
        const cat = categories.find((c) => c.id === categoryId);
        return cat ? cat.name : "-";
    };

    const handleCreate = () => {
        setEditing(null);
        setModalOpen(true);
    };

    const handleEdit = (row) => {
        setEditing(row);
        setModalOpen(true);
    };

    const handleSubmit = (values) => {
        setProcessing(true);
        if (editing) {
            router.put(window.route("admin.services.update", editing.id), values, {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
                onSuccess: () => {
                    setModalOpen(false);
                    setEditing(null);
                },
            });
        } else {
            router.post("/admin/services", values, {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
                onSuccess: () => {
                    setModalOpen(false);
                },
            });
        }
    };

    const handleCancel = () => {
        setModalOpen(false);
        setEditing(null);
    };

    const handleDelete = (id) => {
        router.delete(window.route("admin.services.destroy", id), { preserveScroll: true });
    };

    const columns = useMemo(() => [
        {
            title: "Name",
            dataIndex: "name",
            key: "name",
            render: (v) => <Text style={{ fontSize: 13, fontWeight: 600 }}>{v}</Text>,
        },
        {
            title: "Category",
            dataIndex: "category_id",
            key: "category",
            render: (v) => <Text type="secondary">{getCategoryName(v)}</Text>,
        },
        {
            title: "Slug",
            dataIndex: "slug",
            key: "slug",
            render: (v) => <Text type="secondary">{v}</Text>,
        },
        {
            title: "Price",
            dataIndex: "price",
            key: "price",
            render: (v) => <Text style={{ fontWeight: 500 }}>{formatPrice(v)}</Text>,
        },
        {
            title: "Status",
            dataIndex: "status",
            key: "status",
            render: (v) => (
                <Tag color={v === "active" ? "green" : "default"}>
                    {v === "active" ? "Active" : "Inactive"}
                </Tag>
            ),
        },
        {
            title: "Actions",
            key: "actions",
            render: (_, row) => (
                <Space>
                    <Button icon={<EditOutlined />} onClick={() => handleEdit(row)} />
                    <Popconfirm
                        title="Delete Service"
                        description={`Are you sure you want to delete "${row.name}"?`}
                        onConfirm={() => handleDelete(row.id)}
                        okText="Delete"
                        okButtonProps={{ danger: true }}
                        cancelText="Cancel"
                    >
                        <Button danger icon={<DeleteOutlined />} />
                    </Popconfirm>
                </Space>
            ),
        },
    ], [categories]);

    return (
        <AdminLayout title="Services" breadcrumbs={[{ label: "Services" }]}>
            <Card style={{ border: "1px solid #f0f0f0", borderRadius: 10 }} styles={{ body: { padding: 20 } }}>
                <Space style={{ width: "100%", justifyContent: "space-between" }}>
                    <Text style={{ fontSize: 14, fontWeight: 600 }}>Manage services</Text>
                    <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
                        New Service
                    </Button>
                </Space>

                <div style={{ marginTop: 16 }}>
                    <Table
                        rowKey="id"
                        columns={columns}
                        dataSource={services}
                        pagination={{ pageSize: 15, total }}
                    />
                </div>
            </Card>

            <ServiceModal
                open={modalOpen}
                onCancel={handleCancel}
                onSubmit={handleSubmit}
                processing={processing}
                editing={editing}
                categories={categories}
            />
        </AdminLayout>
    );
}