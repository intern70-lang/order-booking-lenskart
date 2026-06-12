import { useMemo, useState } from "react";
import { router, usePage } from "@inertiajs/react";
import { Button, Card, Space, Table, Typography, Popconfirm } from "antd";
import { PlusOutlined, DeleteOutlined, EditOutlined } from "@ant-design/icons";
import AdminLayout from "../../Layouts/AdminLayout";
import CategoryModal from "../../Components/UI/CategoryModal";
import useFlashMessage from "../../Hooks/useFlashMessage";

const { Text } = Typography;

export default function AdminCategoriesIndex() {
    useFlashMessage();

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
            render: (v) => <Text style={{ fontSize: 13, fontWeight: 600 }}>{v}</Text>,
        },
        {
            title: "Slug",
            dataIndex: "slug",
            key: "slug",
        },
        {
            title: "Description",
            dataIndex: "description",
            key: "description",
            render: (v) => (
                <Text type="secondary">{v || "-"}</Text>
            ),
        },
        {
            title: "Actions",
            key: "actions",
            render: (_, row) => (
                <Space>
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
    ], []);

    return (
        <AdminLayout title="Categories" breadcrumbs={[{ label: "Categories" }]}>
            <Card
                style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                styles={{ body: { padding: 20 } }}
            >
                <Space style={{ width: "100%", justifyContent: "space-between" }}>
                    <Text style={{ fontSize: 14, fontWeight: 600 }}>Manage categories</Text>
                    <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
                        New Category
                    </Button>
                </Space>

                <div style={{ marginTop: 16 }}>
                    <Table
                        rowKey="id"
                        columns={columns}
                        dataSource={categories}
                        pagination={{ pageSize: 15, total }}
                    />
                </div>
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