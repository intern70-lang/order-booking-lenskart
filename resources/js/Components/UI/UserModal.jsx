import React from "react";
import { Modal, Form, Input } from "antd";

export default function UserModal({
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

    React.useEffect(() => {
        if (open && editing) {
            form.setFieldsValue({
                name: editing.name || "",
                email: editing.email || "",
                phone: editing.phone || "",
            });
        } else if (open && !editing) {
            form.resetFields();
        }
    }, [open, editing, form]);

    return (
        <Modal
            open={open}
            title={isEditing ? "Edit User" : "Create User"}
            onCancel={handleCancel}
            onOk={handleSubmit}
            okText={isEditing ? "Update" : "Create"}
            confirmLoading={processing}
            destroyOnHidden
            maskClosable={!processing}
            width={480}
        >
            <Form form={form} layout="vertical" variant="filled">
                <Form.Item
                    label="Full Name"
                    name="name"
                    rules={[
                        {
                            required: true,
                            message: "Full name is required",
                        },
                        {
                            pattern: /^[A-Za-z\s.,]+$/,
                            message:
                                "Name can only contain letters, spaces, dots (.) and commas (,)",
                        },
                        {
                            min: 2,
                            message: "Name must be at least 2 characters",
                        },
                        {
                            max: 100,
                            message: "Name cannot exceed 100 characters",
                        },
                    ]}
                >
                    <Input
                        placeholder="e.g. John Smith"
                        autoComplete="off"
                        size="large"
                    />
                </Form.Item>

                <Form.Item
                    label="Email"
                    name="email"
                    rules={[
                        {
                            required: true,
                            message: "Email is required",
                        },
                        {
                            type: "email",
                            message: "Please enter a valid email address",
                        },
                    ]}
                >
                    <Input
                        placeholder="e.g. john@example.com"
                        autoComplete="off"
                        size="large"
                        disabled={isEditing}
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
                    ]}
                >
                    <Input
                        placeholder="+92 7700 000000"
                        size="large"
                    />
                </Form.Item>

                <Form.Item
                    label={isEditing ? "New Password (optional)" : "Password"}
                    name="password"
                    rules={[
                        {
                            required: !isEditing,
                            message: "Password is required",
                        },
                        {
                            min: 8,
                            message: "Password must be at least 8 characters",
                        },
                    ]}
                >
                    <Input.Password
                        placeholder={isEditing ? "Leave blank to keep current" : "e.g. password123"}
                        size="large"
                    />
                </Form.Item>
            </Form>
        </Modal>
    );
}