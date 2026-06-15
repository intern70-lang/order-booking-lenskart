import { useMemo, useState } from "react";
import { router, usePage } from "@inertiajs/react";
import { Button, Card, Space, Table, Typography, Popconfirm, theme } from "antd";
import { PlusOutlined, DeleteOutlined, EditOutlined, FormOutlined } from "@ant-design/icons";
import AdminLayout from "../../Layouts/AdminLayout";
import CategoryModal from "../../Components/UI/CategoryModal";
import useFlashMessage from "../../Hooks/useFlashMessage";

const { Text } = Typography;

export default function AdminCategoriesIndex() {
    useFlashMessage();
    const { token } = theme.useToken();

    const { props } = usePage();
    const categories = props?.categories?.data || [];
    const total = props?.categories?.total || 0;

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [processing, setProcessing] = useState(false);

    const handleCreate = () => {
        setEditing(null);
        setModalOpen(true);
    };

    const handleEdit = (row) => {
        setEditing(row);
        setModalOpen(true);
    };

    const handleSchema = (row) => {
        router.get(window.route("admin.categories.schema", row.id));
    };

    const handleSubmit = (values) => {
        setProcessing(true);
        if (editing) {
            router.put(window.route("admin.categories.update", editing.id), values, {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
                onSuccess: () => {
                    setModalOpen(false);
                    setEditing(null);
                },
            });
        } else {
            router.post("/admin/categories", values, {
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
        router.delete(window.route("admin.categories.destroy", id), {
            preserveScroll: true,
        });
    };

    const columns = useMemo(() => [
        {
            title: "Name",
            dataIndex: "name",
            key: "name",
            render: (v) => <Text style={{ fontSize: 14, fontWeight: 600 }}>{v}</Text>,
        },
        {
            title: "Slug",
            dataIndex: "slug",
            key: "slug",
            render: (v) => <Text style={{ fontSize: 13, color: token.colorTextSecondary }}>{v}</Text>,
        },
        {
            title: "Description",
            dataIndex: "description",
            key: "description",
            render: (v) => (
                <Text style={{ fontSize: 13, color: token.colorTextSecondary }}>{v || "-"}</Text>
            ),
        },
        {
            title: "Actions",
            key: "actions",
            render: (_, row) => (
                <Space>
                    <Button 
                        icon={<FormOutlined />} 
                        onClick={() => handleSchema(row)} 
                        title="Manage Schema"
                    >
                        Schema
                    </Button>
                    <Button icon={<EditOutlined />} onClick={() => handleEdit(row)} />
                    <Popconfirm
                        title="Delete Category"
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
    ], [token]);

    return (
        <AdminLayout title="Categories" breadcrumbs={[{ label: "Categories" }]}>
            <Card
                style={{ 
                    border: `1px solid ${token.colorBorderSecondary}`, 
                    borderRadius: 12,
                    boxShadow: token.boxShadowTertiary 
                }}
                styles={{ body: { padding: '20px 24px' } }}
            >
                <Space style={{ width: "100%", justifyContent: "space-between", marginBottom: 20 }}>
                    <Text style={{ fontSize: 16, fontWeight: 600 }}>Manage Categories</Text>
                    <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
                        New Category
                    </Button>
                </Space>

                <Table
                    rowKey="id"
                    columns={columns}
                    dataSource={categories}
                    pagination={{ pageSize: 15, total }}
                    size="middle"
                />
            </Card>

            <CategoryModal
                open={modalOpen}
                onCancel={handleCancel}
                onSubmit={handleSubmit}
                processing={processing}
                editing={editing}
            />
        </AdminLayout>
    );
}