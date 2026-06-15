import { useMemo } from "react";
import { router, usePage } from "@inertiajs/react";
import { Button, Card, Space, Table, Typography, Popconfirm, Tag } from "antd";
import {
    PlusOutlined,
    DeleteOutlined,
    EditOutlined,
    PictureTwoTone,
} from "@ant-design/icons";
import AdminLayout from "../../Layouts/AdminLayout";
import useFlashMessage from "../../Hooks/useFlashMessage";

const { Text } = Typography;

export default function AdminServicesIndex() {
    useFlashMessage();

    const { props } = usePage();
    const services = props?.services?.data || [];
    const total = props?.services?.total || 0;
    const categories = props?.categories || [];

    const getCategoryName = (categoryId) => {
        const cat = categories.find((c) => c.id === categoryId);
        return cat ? cat.name : "-";
    };

    const handleCreate = () => {
        router.visit(window.route("admin.services.create"));
    };

    const handleEdit = (row) => {
        router.visit(window.route("admin.services.edit", row.id));
    };

    const handleDelete = (id) => {
        router.delete(window.route("admin.services.destroy", id), {
            preserveScroll: true,
        });
    };

    const columns = useMemo(
        () => [
            {
                title: "Name",
                dataIndex: "name",
                key: "name",
                render: (v, row) => (
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                        }}
                    >
                        {row.service_image_url ? (
                            <img
                                src={row.service_image_url}
                                alt={v}
                                style={{
                                    width: 40,
                                    height: 40,
                                    objectFit: "cover",
                                    borderRadius: 6,
                                    border: "1px solid #f0f0f0",
                                    flexShrink: 0,
                                }}
                            />
                        ) : (
                            <div
                                style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 6,
                                    background: "#f5f5f5",
                                    border: "1px solid #f0f0f0",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexShrink: 0,
                                    fontSize: 18,
                                    color: "#ccc",
                                }}
                            >
                                <PictureTwoTone />
                            </div>
                        )}
                        <Text style={{ fontSize: 13, fontWeight: 600 }}>
                            {v}
                        </Text>
                    </div>
                ),
            },
            {
                title: "Category",
                dataIndex: "category_id",
                key: "category",
                render: (v) => (
                    <Text type="secondary">{getCategoryName(v)}</Text>
                ),
            },
            {
                title: "Credits (Base)",
                dataIndex: "base_credit_cost",
                key: "base_credit_cost",
                render: (v) => <Text style={{ fontWeight: 500 }}>{v}</Text>,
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
                        <Button
                            icon={<EditOutlined />}
                            onClick={() => handleEdit(row)}
                        />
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
        ],
        [categories],
    );

    return (
        <AdminLayout title="Services" breadcrumbs={[{ label: "Services" }]}>
            <Card
                style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                styles={{ body: { padding: 20 } }}
            >
                <Space
                    style={{ width: "100%", justifyContent: "space-between" }}
                >
                    <Text style={{ fontSize: 14, fontWeight: 600 }}>
                        Manage services
                    </Text>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleCreate}
                    >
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
        </AdminLayout>
    );
}
