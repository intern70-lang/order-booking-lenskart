import React from "react";
import { Modal, Form, Select, Input } from "antd";
import FormTextarea from "./FormTextarea";

export default function WorkerModal({
    open,
    onCancel,
    onSubmit,
    processing,
    editing = null,
    users = [],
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

    React.useEffect(() => {
        if (open && editing) {
            form.setFieldsValue({
                user_id: editing.user_id || null,
                phone: editing.phone || "",
                skills: editing.skills || "",
                bio: editing.bio || "",
                status: editing.status || "active",
            });
        } else if (open && !editing) {
            form.resetFields();
        }
    }, [open, editing, form]);

    const availableUsers = users.filter((u) => {
        if (isEditing && editing?.user_id === u.id) return true;
        return !u.is_worker;
    });

    return (
        <Modal
            open={open}
            title={isEditing ? "Edit Worker" : "Create Worker"}
            onCancel={handleCancel}
            onOk={handleSubmit}
            okText={isEditing ? "Update" : "Create"}
            confirmLoading={processing}
            destroyOnHidden
            maskClosable={!processing}
            width={520}
        >
            <Form form={form} layout="vertical" variant="filled">
                <Form.Item
                    label="User"
                    name="user_id"
                    rules={[
                        {
                            required: true,
                            message: "Please select a user",
                        },
                    ]}
                >
                    <Select
                        placeholder="Select a user"
                        options={availableUsers.map((u) => ({
                            value: u.id,
                            label: `${u.name} (${u.email})`,
                        }))}
                        disabled={isEditing}
                    />
                </Form.Item>

                <Form.Item label="Status" name="status">
                    <Select
                        options={[
                            { value: "active", label: "Active" },
                            { value: "inactive", label: "Inactive" },
                        ]}
                    />
                </Form.Item>

                <Form.Item
                    label="Phone"
                    name="phone"
                    rules={[
                        {
                            pattern: /^(?:\+92|92|0)?3\d{9}$/,
                            message:
                                "Enter a valid mobile number (03XXXXXXXXX)",
                        },
                        {
                            max: 20,
                            message: "Phone cannot exceed 20 characters",
                        },
                    ]}
                >
                    <Input
                        placeholder="+92 7700 000000"
                        size="large"
                    />
                </Form.Item>

                <Form.Item
                    label="Skills"
                    name="skills"
                    rules={[
                        {
                            max: 255,
                            message: "Skills cannot exceed 255 characters",
                        },
                    ]}
                >
                    <Input
                        placeholder="e.g. Screen Repair, Battery"
                        size="large"
                    />
                </Form.Item>

                <Form.Item
                    label="Bio"
                    name="bio"
                    rules={[
                        {
                            max: 500,
                            message: "Bio cannot exceed 500 characters",
                        },
                    ]}
                >
                    <FormTextarea
                        name="bio"
                        placeholder="Brief description about the worker"
                        rows={3}
                    />
                </Form.Item>
            </Form>
        </Modal>
    );
}