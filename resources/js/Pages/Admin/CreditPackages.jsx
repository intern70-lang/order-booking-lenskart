import { useState } from "react";
import { Head, router } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import {
    Button, Modal, Form, Input, InputNumber, Switch,
    Table, Space, Tag, Popconfirm, Typography, Card, message,
} from "antd";
import {
    PlusOutlined, EditOutlined, DeleteOutlined,
    CheckOutlined, StopOutlined, CreditCardOutlined,
} from "@ant-design/icons";

const { Text } = Typography;

function PackageModal({ open, onClose, initial }) {
    const [form] = Form.useForm();
    const isEdit = !!initial;

    const handleSubmit = (values) => {
        const payload = {
            ...values,
            bonus_credits: values.bonus_credits ?? 0,
            is_active: values.is_active ?? true,
            sort_order: values.sort_order ?? 0,
        };

        if (isEdit) {
            router.put(`/admin/credit-packages/${initial.id}`, payload, {
                onSuccess: () => { message.success("Package updated."); onClose(); },
                onError: () => message.error("Failed to update package."),
            });
        } else {
            router.post("/admin/credit-packages", payload, {
                onSuccess: () => { message.success("Package created."); form.resetFields(); onClose(); },
                onError: () => message.error("Failed to create package."),
            });
        }
    };

    return (
        <Modal
            title={isEdit ? "Edit Credit Package" : "Create Credit Package"}
            open={open}
            onCancel={onClose}
            onOk={() => form.submit()}
            okText={isEdit ? "Save" : "Create"}
            destroyOnClose
        >
            <Form
                form={form}
                layout="vertical"
                initialValues={initial ?? { is_active: true, bonus_credits: 0, sort_order: 0 }}
                onFinish={handleSubmit}
            >
                <Form.Item name="name" label="Package Name"
                    rules={[{ required: true, message: "Name is required" }]}>
                    <Input placeholder="e.g. Starter Pack" />
                </Form.Item>

                <Form.Item name="price_cents" label="Price (in cents)"
                    rules={[{ required: true, message: "Price is required" }]}
                    help="e.g. 1000 = $10.00">
                    <InputNumber min={1} style={{ width: "100%" }} placeholder="1000" />
                </Form.Item>

                <Form.Item name="base_credits" label="Base Credits"
                    rules={[{ required: true, message: "Base credits required" }]}>
                    <InputNumber min={1} style={{ width: "100%" }} placeholder="50000" />
                </Form.Item>

                <Form.Item name="bonus_credits" label="Bonus Credits">
                    <InputNumber min={0} style={{ width: "100%" }} placeholder="0" />
                </Form.Item>

                <Form.Item name="sort_order" label="Sort Order">
                    <InputNumber min={0} style={{ width: "100%" }} placeholder="0" />
                </Form.Item>

                <Form.Item name="is_active" label="Active" valuePropName="checked">
                    <Switch />
                </Form.Item>
            </Form>
        </Modal>
    );
}

export default function CreditPackages({ packages }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const openCreate = () => { setEditing(null); setModalOpen(true); };
    const openEdit = (pkg) => { setEditing(pkg); setModalOpen(true); };
    const closeModal = () => setModalOpen(false);

    const handleDelete = (id) => {
        router.delete(`/admin/credit-packages/${id}`, {
            onSuccess: () => message.success("Package deleted."),
            onError: () => message.error("Failed to delete."),
        });
    };

    const handleToggle = (pkg) => {
        router.patch(`/admin/credit-packages/${pkg.id}/toggle`, {}, {
            onSuccess: () => message.success(`Package ${pkg.is_active ? "deactivated" : "activated"}.`),
            onError: () => message.error("Failed to toggle."),
        });
    };

    const columns = [
        {
            title: "Name",
            dataIndex: "name",
            key: "name",
            render: (name) => <Text strong>{name}</Text>,
        },
        {
            title: "Price",
            dataIndex: "price_cents",
            key: "price_cents",
            render: (cents) => (
                <Text style={{ fontWeight: 600 }}>
                    ${(cents / 100).toFixed(2)}
                </Text>
            ),
        },
        {
            title: "Base Credits",
            dataIndex: "base_credits",
            key: "base_credits",
            render: (v) => <Text>{v?.toLocaleString()}</Text>,
        },
        {
            title: "Bonus Credits",
            dataIndex: "bonus_credits",
            key: "bonus_credits",
            render: (v) =>
                v > 0 ? (
                    <Tag color="green">+{v?.toLocaleString()}</Tag>
                ) : (
                    <Text style={{ color: "#ccc" }}>—</Text>
                ),
        },
        {
            title: "Total Credits",
            dataIndex: "total_credits",
            key: "total_credits",
            render: (v) => (
                <Text style={{ fontWeight: 700, color: "#2563eb" }}>
                    {v?.toLocaleString()}
                </Text>
            ),
        },
        {
            title: "Sort",
            dataIndex: "sort_order",
            key: "sort_order",
            width: 70,
            render: (v) => <Text style={{ color: "#999" }}>{v}</Text>,
        },
        {
            title: "Status",
            dataIndex: "is_active",
            key: "is_active",
            render: (active) =>
                active ? (
                    <Tag color="green">Active</Tag>
                ) : (
                    <Tag color="default">Inactive</Tag>
                ),
        },
        {
            title: "Actions",
            key: "actions",
            width: 140,
            render: (_, row) => (
                <Space size={4}>
                    <Button
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => openEdit(row)}
                    />
                    <Button
                        size="small"
                        icon={row.is_active ? <StopOutlined /> : <CheckOutlined />}
                        onClick={() => handleToggle(row)}
                        title={row.is_active ? "Deactivate" : "Activate"}
                    />
                    <Popconfirm
                        title="Delete this package?"
                        onConfirm={() => handleDelete(row.id)}
                        okText="Delete"
                        okButtonProps={{ danger: true }}
                    >
                        <Button size="small" danger icon={<DeleteOutlined />} />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <AdminLayout
            title="Credit Packages"
            breadcrumbs={[{ label: "Credit Packages" }]}
        >
            <Head title="Credit Packages" />

            <PackageModal open={modalOpen} onClose={closeModal} initial={editing} />

            <Card
                styles={{ body: { padding: 0 } }}
                style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                extra={
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={openCreate}
                        style={{ background: "#0a0a0a", borderColor: "#0a0a0a" }}
                    >
                        New Package
                    </Button>
                }
                title={
                    <Space>
                        <CreditCardOutlined />
                        <Text strong>All Credit Packages</Text>
                    </Space>
                }
            >
                <Table
                    columns={columns}
                    dataSource={packages ?? []}
                    rowKey="id"
                    pagination={false}
                    size="middle"
                    style={{ fontSize: 13 }}
                />
            </Card>
        </AdminLayout>
    );
}
