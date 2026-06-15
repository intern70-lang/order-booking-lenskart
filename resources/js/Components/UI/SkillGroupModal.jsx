import React, { useState, useEffect } from "react";
import { Modal, Form, Input } from "antd";

export default function SkillGroupModal({
    open,
    onCancel,
    onSubmit,
    processing,
    editing = null,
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
            });
        } else if (open && !editing) {
            form.resetFields();
        }
    }, [open, editing, form]);

    return (
        <Modal
            open={open}
            title={isEditing ? "Edit Skill Group" : "Create Skill Group"}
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
                    label="Group Name"
                    name="name"
                    rules={[
                        {
                            required: true,
                            message: "Skill group name is required",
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
                            message:
                                "Letters, numbers, spaces, dots, dashes only",
                        },
                    ]}
                >
                    <Input
                        placeholder="e.g. Mobile Repair, Web Development"
                        size="large"
                    />
                </Form.Item>
            </Form>
        </Modal>
    );
}
