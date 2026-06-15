import { useMemo, useState } from "react";
import { router, usePage } from "@inertiajs/react";
import {
    Button,
    Card,
    Space,
    Table,
    Typography,
    Popconfirm,
    Tag,
    Input,
    Collapse,
    Badge,
} from "antd";
import {
    PlusOutlined,
    DeleteOutlined,
    EditOutlined,
    SearchOutlined,
    FolderOutlined,
    FolderOpenOutlined,
} from "@ant-design/icons";
import AdminLayout from "../../Layouts/AdminLayout";
import useFlashMessage from "../../Hooks/useFlashMessage";
import SkillModal from "../../Components/UI/SkillModal";
import SkillGroupModal from "../../Components/UI/SkillGroupModal";

const { Text } = Typography;
const { Panel } = Collapse;

export default function AdminSkillsIndex(props) {
    useFlashMessage();
    const skills = props?.skills?.data || [];
    const total = props?.skills?.total || 0;
    const skillGroupsFromProps = props?.skillGroups || [];

    const [searchText, setSearchText] = useState("");
    const [groupModalOpen, setGroupModalOpen] = useState(false);
    const [skillModalOpen, setSkillModalOpen] = useState(false);
    const [editingGroup, setEditingGroup] = useState(null);
    const [editingSkill, setEditingSkill] = useState(null);
    const [activeGroup, setActiveGroup] = useState(null);
    const [processing, setProcessing] = useState(false);

    // Build tree structure from flat data
    const treeData = useMemo(() => {
        return skillGroupsFromProps.map((group) => ({
            ...group,
            key: `group-${group.id}`,
            skills: skills.filter((s) => s.skill_group_id === group.id),
        }));
    }, [skillGroupsFromProps, skills]);

    const filteredTree = useMemo(() => {
        if (!searchText) return treeData;
        const search = searchText.toLowerCase();
        return treeData
            .map((group) => ({
                ...group,
                skills: group.skills.filter((s) =>
                    s.name.toLowerCase().includes(search),
                ),
            }))
            .filter(
                (group) =>
                    group.name.toLowerCase().includes(search) ||
                    group.skills.length > 0,
            );
    }, [treeData, searchText]);

    // Group handlers
    const handleCreateGroup = () => {
        setEditingGroup(null);
        setGroupModalOpen(true);
    };

    const handleEditGroup = (group, e) => {
        e.stopPropagation();
        setEditingGroup(group);
        setGroupModalOpen(true);
    };

    const handleGroupSubmit = (values) => {
        setProcessing(true);
        if (editingGroup) {
            router.put(`/admin/skill-groups/${editingGroup.id}`, values, {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
                onSuccess: () => {
                    setGroupModalOpen(false);
                    setEditingGroup(null);
                },
            });
        } else {
            router.post("/admin/skill-groups", values, {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
                onSuccess: () => {
                    setGroupModalOpen(false);
                },
            });
        }
    };

    const handleDeleteGroup = (id) => {
        router.delete(`/admin/skill-groups/${id}`, { preserveScroll: true });
    };

    // Skill handlers
    const handleCreateSkill = (groupId = null) => {
        setEditingSkill(null);
        setActiveGroup(groupId);
        setSkillModalOpen(true);
    };

    const handleEditSkill = (skill, e) => {
        e.stopPropagation();
        setEditingSkill(skill);
        setActiveGroup(skill.skill_group_id);
        setSkillModalOpen(true);
    };

    const handleSkillSubmit = (values) => {
        setProcessing(true);
        if (editingSkill) {
            router.put(`/admin/skills/${editingSkill.id}`, values, {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
                onSuccess: () => {
                    setSkillModalOpen(false);
                    setEditingSkill(null);
                },
            });
        } else {
            router.post("/admin/skills", values, {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
                onSuccess: () => {
                    setSkillModalOpen(false);
                },
            });
        }
    };

    const handleDeleteSkill = (id) => {
        router.delete(`/admin/skills/${id}`, { preserveScroll: true });
    };

    const handleCancelGroup = () => {
        setGroupModalOpen(false);
        setEditingGroup(null);
    };

    const handleCancelSkill = () => {
        setSkillModalOpen(false);
        setEditingSkill(null);
    };

    return (
        <AdminLayout title="Skills" breadcrumbs={[{ label: "Skills" }]}>
            <Card
                style={{
                    border: "1px solid #f0f0f0",
                    borderRadius: 10,
                }}
                styles={{ body: { padding: 20 } }}
            >
                <Space
                    style={{ width: "100%", justifyContent: "space-between" }}
                >
                    <Text style={{ fontSize: 14, fontWeight: 600 }}>
                        Manage Skills & Skill Groups
                    </Text>
                    <Space>
                        <Input
                            placeholder="Search skills..."
                            prefix={<SearchOutlined />}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            style={{ width: 200 }}
                            allowClear
                        />
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={handleCreateGroup}
                        >
                            New Group
                        </Button>
                    </Space>
                </Space>

                <div style={{ marginTop: 16 }}>
                    {filteredTree.length === 0 ? (
                        <div style={{ textAlign: "center", padding: 48 }}>
                            <Text type="secondary">
                                No skill groups yet. Create one to get started.
                            </Text>
                        </div>
                    ) : (
                        <Collapse
                            defaultActiveKey={[]}
                            ghost
                            style={{ background: "transparent" }}
                        >
                            {filteredTree.map((group) => (
                                <Panel
                                    key={group.id}
                                    header={
                                        <Space
                                            style={{
                                                width: "100%",
                                                justifyContent: "space-between",
                                            }}
                                        >
                                            <Space>
                                                <FolderOutlined
                                                    style={{ color: "#722ed1" }}
                                                />
                                                <Text strong>{group.name}</Text>
                                                <Badge
                                                    count={
                                                        group.skills_count || 0
                                                    }
                                                    style={{
                                                        backgroundColor:
                                                            "#f0f0f0",
                                                        color: "#666",
                                                    }}
                                                />
                                            </Space>
                                            <Space size="small">
                                                <Button
                                                    size="small"
                                                    icon={<PlusOutlined />}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleCreateSkill(
                                                            group.id,
                                                        );
                                                    }}
                                                >
                                                    Add Skill
                                                </Button>
                                                <Button
                                                    size="small"
                                                    icon={<EditOutlined />}
                                                    onClick={(e) =>
                                                        handleEditGroup(
                                                            group,
                                                            e,
                                                        )
                                                    }
                                                />
                                                <Popconfirm
                                                    title="Delete Group"
                                                    description={`Delete "${group.name}" and all its skills?`}
                                                    onConfirm={() =>
                                                        handleDeleteGroup(
                                                            group.id,
                                                        )
                                                    }
                                                    okText="Delete"
                                                    okButtonProps={{
                                                        danger: true,
                                                    }}
                                                >
                                                    <Button
                                                        size="small"
                                                        danger
                                                        icon={
                                                            <DeleteOutlined />
                                                        }
                                                        onClick={(e) =>
                                                            e.stopPropagation()
                                                        }
                                                    />
                                                </Popconfirm>
                                            </Space>
                                        </Space>
                                    }
                                >
                                    {group.skills.length === 0 ? (
                                        <div
                                            style={{
                                                padding: "8px 0",
                                                color: "#999",
                                            }}
                                        >
                                            <Text type="secondary">
                                                No skills in this group
                                            </Text>
                                        </div>
                                    ) : (
                                        <div
                                            style={{
                                                display: "flex",
                                                flexWrap: "wrap",
                                                gap: 8,
                                                padding: "8px 0",
                                            }}
                                        >
                                            {group.skills.map((skill) => (
                                                <Tag
                                                    key={skill.id}
                                                    color="blue"
                                                    style={{
                                                        padding: "4px 12px",
                                                        fontSize: 13,
                                                    }}
                                                    closable
                                                    onClose={() =>
                                                        handleDeleteSkill(
                                                            skill.id,
                                                        )
                                                    }
                                                    onClick={(e) =>
                                                        e.stopPropagation()
                                                    }
                                                >
                                                    <Space>
                                                        <span
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleEditSkill(
                                                                    skill,
                                                                    e,
                                                                );
                                                            }}
                                                            style={{
                                                                cursor: "pointer",
                                                            }}
                                                        >
                                                            {skill.name}
                                                        </span>
                                                    </Space>
                                                </Tag>
                                            ))}
                                        </div>
                                    )}
                                </Panel>
                            ))}
                        </Collapse>
                    )}
                </div>
            </Card>

            <SkillGroupModal
                open={groupModalOpen}
                onCancel={handleCancelGroup}
                onSubmit={handleGroupSubmit}
                processing={processing}
                editing={editingGroup}
            />

            <SkillModal
                open={skillModalOpen}
                onCancel={handleCancelSkill}
                onSubmit={handleSkillSubmit}
                processing={processing}
                editing={editingSkill}
                skillGroups={skillGroupsFromProps}
                defaultGroupId={activeGroup}
            />
        </AdminLayout>
    );
}
