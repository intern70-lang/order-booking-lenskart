import { useMemo, useState } from "react";
import { router, usePage } from "@inertiajs/react";
import { Button, Card, Space, Table, Typography, Popconfirm, Tag } from "antd";
import { PlusOutlined, DeleteOutlined, EditOutlined } from "@ant-design/icons";
import AdminLayout from "../../Layouts/AdminLayout";
import WorkerModal from "../../Components/UI/WorkerModal";
import useFlashMessage from "../../Hooks/useFlashMessage";

const { Text } = Typography;

export default function AdminWorkersIndex() {
    useFlashMessage();

    const { props } = usePage();
    const workers = props?.workers?.data || [];
    const total = props?.workers?.total || 0;
    const users = props?.users || [];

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
            router.put(window.route("admin.workers.update", editing.id), values, {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
                onSuccess: () => {
                    setModalOpen(false);
                    setEditing(null);
                },
            });
        } else {
            router.post("/admin/workers", values, {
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
        router.delete(window.route("admin.workers.destroy", id), { preserveScroll: true });
    };

    const columns = useMemo(() => [
        {
            title: "User",
            key: "user",
            render: (_, row) => (
                <div>
                    <Text style={{ fontSize: 13, fontWeight: 600 }}>{row.user?.name || "-"}</Text>
                    <div>
                        <Text type="secondary" style={{ fontSize: 12 }}>{row.user?.email || "-"}</Text>
                    </div>
                </div>
            ),
        },
        {
            title: "Phone",
            dataIndex: "phone",
            key: "phone",
            render: (v) => <Text type="secondary">{v || "-"}</Text>,
        },
        {
            title: "Skills",
            dataIndex: "skills",
            key: "skills",
            render: (v) => (v ? <Tag color="blue">{v}</Tag> : <Text type="secondary">-</Text>),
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
                        title="Delete Worker"
                        description={`Are you sure you want to delete "${row.user?.name}"?`}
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
    ], [users]);

    return (
        <AdminLayout title="Workers" breadcrumbs={[{ label: "Workers" }]}>
            <Card style={{ border: "1px solid #f0f0f0", borderRadius: 10 }} styles={{ body: { padding: 20 } }}>
                <Space style={{ width: "100%", justifyContent: "space-between" }}>
                    <Text style={{ fontSize: 14, fontWeight: 600 }}>Manage workers</Text>
                    <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
                        New Worker
                    </Button>
                </Space>

                <div style={{ marginTop: 16 }}>
                    <Table
                        rowKey="id"
                        columns={columns}
                        dataSource={workers}
                        pagination={{ pageSize: 15, total }}
                    />
                </div>
            </Card>

            <WorkerModal
                open={modalOpen}
                onCancel={handleCancel}
                onSubmit={handleSubmit}
                processing={processing}
                editing={editing}
                users={users}
            />
        </AdminLayout>
    );
}