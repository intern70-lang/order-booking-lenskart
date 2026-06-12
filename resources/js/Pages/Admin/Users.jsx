import { useMemo, useState } from "react";
import { router, usePage } from "@inertiajs/react";
import { Button, Card, Space, Table, Typography, Popconfirm } from "antd";
import { PlusOutlined, DeleteOutlined, EditOutlined } from "@ant-design/icons";
import AdminLayout from "../../Layouts/AdminLayout";
import UserModal from "../../Components/UI/UserModal";
import useFlashMessage from "../../Hooks/useFlashMessage";

const { Text } = Typography;

export default function AdminUsersIndex() {
    useFlashMessage();

    const { props } = usePage();
    const users = props?.users?.data || [];
    const total = props?.users?.total || 0;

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
            router.put(window.route("admin.users.update", editing.id), values, {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
                onSuccess: () => {
                    setModalOpen(false);
                    setEditing(null);
                },
            });
        } else {
            router.post("/admin/users", values, {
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
        router.delete(window.route("admin.users.destroy", id), { preserveScroll: true });
    };

    const columns = useMemo(() => [
        {
            title: "Name",
            dataIndex: "name",
            key: "name",
            render: (v) => <Text style={{ fontSize: 13, fontWeight: 600 }}>{v}</Text>,
        },
        {
            title: "Email",
            dataIndex: "email",
            key: "email",
            render: (v) => <Text type="secondary">{v}</Text>,
        },
        {
            title: "Phone",
            dataIndex: "phone",
            key: "phone",
            render: (v) => <Text type="secondary">{v || "-"}</Text>,
        },
        {
            title: "Created",
            dataIndex: "created_at",
            key: "created_at",
            render: (v) => <Text type="secondary">{v ? new Date(v).toLocaleDateString() : "-"}</Text>,
        },
        {
            title: "Actions",
            key: "actions",
            render: (_, row) => (
                <Space>
                    <Button icon={<EditOutlined />} onClick={() => handleEdit(row)} />
                    <Popconfirm
                        title="Delete User"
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
        <AdminLayout title="Users" breadcrumbs={[{ label: "Users" }]}>
            <Card style={{ border: "1px solid #f0f0f0", borderRadius: 10 }} styles={{ body: { padding: 20 } }}>
                <Space style={{ width: "100%", justifyContent: "space-between" }}>
                    <Text style={{ fontSize: 14, fontWeight: 600 }}>Manage users</Text>
                    <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
                        New User
                    </Button>
                </Space>

                <div style={{ marginTop: 16 }}>
                    <Table
                        rowKey="id"
                        columns={columns}
                        dataSource={users}
                        pagination={{ pageSize: 15, total }}
                    />
                </div>
            </Card>

            <UserModal
                open={modalOpen}
                onCancel={handleCancel}
                onSubmit={handleSubmit}
                processing={processing}
                editing={editing}
            />
        </AdminLayout>
    );
}