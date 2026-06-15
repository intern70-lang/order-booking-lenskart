import React, { useMemo, useState, useEffect } from "react";
import { useForm } from "@inertiajs/react";
import { Modal, Form, Select, Input, InputNumber, Row, Col, Typography, Divider } from "antd";
import { UserOutlined } from "@ant-design/icons";
import FormTextarea from "./FormTextarea";

const { Text } = Typography;

export default function WorkerModal({
    open,
    onClose,
    worker = null,
    skillGroups = [],
    skills = [],
    onSuccess = null,
}) {
    const isEdit = !!worker;
    const [antForm] = Form.useForm();
    const [selectedGroupId, setSelectedGroupId] = useState(null);

    // ── Inertia useForm ──────────────────────────────────────────────────────
    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            name: "",
            email: "",
            password: "",
            phone: "",
            bio: "",
            status: "active",
            experience_years: null,
            portfolio_url: "",
            skill_group_id: null,
            selected_skills: [],
        });

    // Sync form fields when modal opens or worker changes
    useEffect(() => {
        if (open) {
            const groupId = worker?.skill_group_id || null;
            setSelectedGroupId(groupId);

            const values = {
                name: worker?.user?.name || worker?.name || "",
                email: worker?.user?.email || worker?.email || "",
                phone: worker?.phone || "",
                bio: worker?.bio || "",
                status: worker?.status || "active",
                experience_years: worker?.experience_years || null,
                portfolio_url: worker?.portfolio_url || "",
                skill_group_id: groupId,
                selected_skills: worker?.selected_skills || [],
            };
            
            // Note: password is not set in values when editing, left blank
            
            // Batch update inertia state
            for (const [key, val] of Object.entries(values)) {
                setData(key, val);
            }
            
            antForm.setFieldsValue(values);
            clearErrors();
        } else {
            reset();
            antForm.resetFields();
            clearErrors();
            setSelectedGroupId(null);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, worker]);

    // Map Inertia server errors → Ant Design field errors
    useEffect(() => {
        if (Object.keys(errors).length > 0) {
            const fieldErrors = Object.entries(errors).map(([name, msg]) => ({
                name,
                errors: [msg],
            }));
            antForm.setFields(fieldErrors);
        }
    }, [errors, antForm]);

    // ── Handlers ─────────────────────────────────────────────────────────────
    const handleValuesChange = (changed) => {
        // Update inertia state for any changed field
        Object.entries(changed).forEach(([k, v]) => setData(k, v));
        
        // If skill group changed, reset selected skills
        if (changed.skill_group_id !== undefined) {
            setSelectedGroupId(changed.skill_group_id);
            setData("selected_skills", []);
            antForm.setFieldValue("selected_skills", []);
        }
    };

    const handleSubmit = async () => {
        try {
            await antForm.validateFields();
        } catch {
            return;
        }

        const opts = {
            preserveScroll: true,
            onSuccess: () => {
                onSuccess?.();
                onClose();
            },
        };

        if (isEdit) {
            put(`/admin/workers/${worker.id}`, opts);
        } else {
            post("/admin/workers", opts);
        }
    };

    const handleCancel = () => {
        if (!processing) onClose();
    };

    const filteredSkills = useMemo(() => {
        if (!selectedGroupId) return skills;
        return skills.filter((s) => s.skill_group_id === selectedGroupId);
    }, [skills, selectedGroupId]);

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <Modal
            open={open}
            title={
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <UserOutlined style={{ color: "#1890ff" }} />
                    <span>{isEdit ? "Edit Worker" : "Add Worker"}</span>
                </div>
            }
            onCancel={handleCancel}
            onOk={handleSubmit}
            okText={isEdit ? "Update Worker" : "Save Worker"}
            cancelText="Cancel"
            confirmLoading={processing}
            destroyOnHidden
            maskClosable={!processing}
            width={560}
        >
            <Divider style={{ margin: "12px 0" }} />

            <Form
                form={antForm}
                layout="vertical"
                onValuesChange={handleValuesChange}
                requiredMark="optional"
                size="middle"
                variant="filled"
            >
                <Row gutter={16} style={{ marginBottom: 16 }}>
                    {!isEdit ? (
                        <>
                            <Col span={24}>
                                <Form.Item
                                    label="Full Name"
                                    name="name"
                                    rules={[
                                        { required: true, message: "Please enter full name" },
                                        { min: 2, message: "Name must be at least 2 characters" },
                                    ]}
                                >
                                    <Input placeholder="Enter full name" size="large" />
                                </Form.Item>
                            </Col>

                            <Col span={24}>
                                <Form.Item
                                    label="Email Address"
                                    name="email"
                                    rules={[
                                        { required: true, message: "Please enter email" },
                                        { type: "email", message: "Please enter a valid email" },
                                    ]}
                                >
                                    <Input placeholder="worker@example.com" size="large" />
                                </Form.Item>
                            </Col>

                            <Col span={24}>
                                <Form.Item
                                    label="Password"
                                    name="password"
                                    rules={[
                                        { required: true, message: "Please enter password" },
                                        { min: 8, message: "Password must be at least 8 characters" },
                                    ]}
                                >
                                    <Input.Password placeholder="Enter password" size="large" />
                                </Form.Item>
                            </Col>
                        </>
                    ) : (
                        <Col span={24}>
                            <div style={{ marginBottom: 16, padding: 12, background: "#f5f5f5", borderRadius: 6 }}>
                                <strong>User:</strong> {worker?.user?.name || "N/A"}
                                <br />
                                <strong>Email:</strong> {worker?.user?.email || "N/A"}
                            </div>
                        </Col>
                    )}

                    <Col span={12}>
                        <Form.Item label="Status" name="status">
                            <Select
                                placeholder="Select status"
                                options={[
                                    { value: "active", label: "Active" },
                                    { value: "inactive", label: "Inactive" },
                                ]}
                            />
                        </Form.Item>
                    </Col>

                    <Col span={12}>
                        <Form.Item
                            label="Phone Number"
                            name="phone"
                            rules={[
                                {
                                    pattern: /^(\+|92|0)?3\d{9}$/,
                                    message: "Enter valid mobile (03XXXXXXXXX)",
                                },
                            ]}
                        >
                            <Input placeholder="+92 7700 000000" size="large" />
                        </Form.Item>
                    </Col>

                    <Col span={24}>
                        <Form.Item
                            label="Professional Bio"
                            name="bio"
                            rules={[
                                { max: 1000, message: "Bio cannot exceed 1000 characters" },
                            ]}
                        >
                            <FormTextarea placeholder="Brief professional bio..." rows={3} />
                        </Form.Item>
                    </Col>

                    <Col span={12}>
                        <Form.Item label="Years of Experience" name="experience_years">
                            <InputNumber
                                min={0}
                                max={50}
                                placeholder="0"
                                style={{ width: "100%" }}
                                size="large"
                            />
                        </Form.Item>
                    </Col>

                    <Col span={12}>
                        <Form.Item
                            label="Portfolio URL"
                            name="portfolio_url"
                            rules={[
                                { type: "url", message: "Enter a valid URL" },
                            ]}
                        >
                            <Input placeholder="https://portfolio.example.com" size="large" />
                        </Form.Item>
                    </Col>

                    <Col span={12}>
                        <Form.Item label="Skill Group" name="skill_group_id">
                            <Select
                                placeholder="Select a skill group"
                                options={skillGroups.map((g) => ({
                                    value: g.id,
                                    label: g.name,
                                }))}
                                allowClear
                            />
                        </Form.Item>
                    </Col>

                    <Col span={12}>
                        <Form.Item
                            label="Specific Skills"
                            name="selected_skills"
                            dependencies={["skill_group_id"]}
                        >
                            <Select
                                placeholder={
                                    selectedGroupId
                                        ? "Select skills"
                                        : "Select a skill group first"
                                }
                                options={filteredSkills.map((s) => ({
                                    value: s.id,
                                    label: s.name,
                                }))}
                                mode="multiple"
                                disabled={!selectedGroupId}
                            />
                        </Form.Item>
                    </Col>
                </Row>
            </Form>
        </Modal>
    );
}
