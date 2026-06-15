import React, { useState, useEffect } from "react";
import { Modal, Form, Input, Select } from "antd";

export default function SkillModal({
    open,
    onCancel,
    onSubmit,
    processing,
    editing = null,
    skillGroups = [],
    defaultGroupId = null,
}) {
    const isEditing = !!editing;

    const [form] = Form.useForm();

    const handleSubmit = () => {
        form.validateFields().then((values) => {
            onSubmit(values);
        });
    };

    const handleCancel = () => {
        form.resetFields();
        onCancel();
    };

    useEffect(() => {
        if (open && editing) {
            form.setFieldsValue({
                name: editing.name || "",
                skill_group_id: editing.skill_group_id || null,
            });
        } else if (open && !editing) {
            form.setFieldsValue({
                skill_group_id: defaultGroupId,
            });
        }
    }, [open, editing, form, defaultGroupId]);

    return (
        <Modal
            open={open}
            title={isEditing ? "Edit Skill" : "Create Skill"}
            onCancel={handleCancel}
            onOk={handleSubmit}
            okText={isEditing ? "Update" : "Create"}
            confirmLoading={processing}
            destroyOnHidden
            maskClosable={!processing}
            width={400}
        >
            <Form form={form} layout="vertical" variant="filled">
                <Form.Item
                    label="Skill Group"
                    name="skill_group_id"
                    rules={[
                        {
                            required: true,
                            message: "Please select a skill group",
                        },
                    ]}
                >
                    <Select
                        placeholder="Select a skill group"
                        options={skillGroups.map((g) => ({
                            value: g.id,
                            label: g.name,
                        }))}
                    />
                </Form.Item>

                <Form.Item
                    label="Skill Name"
                    name="name"
                    rules={[
                        {
                            required: true,
                            message: "Skill name is required",
                        },
                        {
                            min: 2,
                            message: "Name must be at least 2 characters",
                        },
                        {
                            max: 100,
                            message: "Name cannot exceed 100 characters",
                        },
                        {
                            pattern: /^[A-Za-z0-9\s.,\-]+$/,
                            message: "Letters, numbers, spaces, dots, dashes only",
                        },
                    ]}
                >
                    <Input
                        placeholder="e.g. Screen Replacement, React.js"
                        size="large"
                    />
                </Form.Item>
            </Form>
        </Modal>
    );
}