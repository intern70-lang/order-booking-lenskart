import { useMemo, useState, useEffect } from "react";
import { router, usePage } from "@inertiajs/react";
import { Button, Card, Space, Table, Typography, Popconfirm, Tag, Input, message } from "antd";
import { PlusOutlined, DeleteOutlined, EditOutlined, SearchOutlined } from "@ant-design/icons";
import AdminLayout from "../../Layouts/AdminLayout";
import WorkerModal from "../../Components/UI/WorkerModal";
import useFlashMessage from "../../Hooks/useFlashMessage";

const { Text } = Typography;

export default function AdminWorkersIndex() {
    useFlashMessage();

    const { props } = usePage();
    const workers = props?.workers?.data || [];
    const total = props?.workers?.total || 0;
    const skillGroups = props?.skillGroups || [];
    const skills = props?.skills || [];

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [searchText, setSearchText] = useState("");

    const filteredWorkers = useMemo(() => {
        if (!searchText) return workers;
        const search = searchText.toLowerCase();
        return workers.filter((w) => {
            const name = w.user?.name?.toLowerCase() || "";
            const email = w.user?.email?.toLowerCase() || "";
            const groupName = w.skill_group?.name?.toLowerCase() || "";
            return name.includes(search) || email.includes(search) || groupName.includes(search);
        });
    }, [workers, searchText]);

    // Build skills map for display
    const skillsMap = useMemo(() => {
        const map = {};
        skills.forEach((s) => {
            map[s.id] = s.name;
        });
        return map;
    }, [skills]);

    const handleCreate = () => {
        setEditing(null);
        setModalOpen(true);
    };

    const handleEdit = (row) => {
        setEditing(row);
        setModalOpen(true);
    };

    const handleCancel = () => {
        setModalOpen(false);
        setEditing(null);
    };


    const handleDelete = (id) => {
        router.delete(`/admin/workers/${id}`, { preserveScroll: true });
    };


    const columns = useMemo(() => [
        {
            title: "Worker",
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
            title: "Contact",
            key: "contact",
            render: (_, row) => (
                <Text type="secondary" style={{ fontSize: 13 }}>
                    {row.phone || "-"}
                </Text>
            ),
        },
        {
            title: "Skill Group",
            key: "skillGroup",
            render: (_, row) => (
                row.skill_group ? (
                    <Tag color="purple">{row.skill_group.name}</Tag>
                ) : (
                    <Text type="secondary">-</Text>
                )
            ),
        },
        {
            title: "Experience",
            key: "experience",
            render: (_, row) => (
                <Text type="secondary" style={{ fontSize: 13 }}>
                    {row.experience_years ? `${row.experience_years} yrs` : "-"}
                </Text>
            ),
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
    ], [skillsMap]);

    return (
        <AdminLayout title="Workers" breadcrumbs={[{ label: "Workers" }]}>
            <Card style={{ border: "1px solid #f0f0f0", borderRadius: 10 }} styles={{ body: { padding: 20 } }}>
                <Space style={{ width: "100%", justifyContent: "space-between" }}>
                    <Text style={{ fontSize: 14, fontWeight: 600 }}>Manage Workers</Text>
                    <Space>
                        <Input
                            placeholder="Search workers..."
                            prefix={<SearchOutlined />}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            style={{ width: 200 }}
                            allowClear
                        />
                        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
                            New Worker
                        </Button>
                    </Space>
                </Space>

                <div style={{ marginTop: 16 }}>
                    <Table
                        rowKey="id"
                        columns={columns}
                        dataSource={filteredWorkers}
                        pagination={{ pageSize: 15, total }}
                    />
                </div>
            </Card>

            {/* Refresh workers after successful create/update */}
            <WorkerModal
                open={modalOpen}
                onClose={handleCancel}
                worker={editing}
                skillGroups={skillGroups}
                skills={skills}
                onSuccess={() => router.reload({ preserveScroll: true })}
            />
        </AdminLayout>
    );
}
