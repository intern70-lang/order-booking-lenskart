import React from "react";
import { Modal, Form, Input } from "antd";
import FormTextarea from "./FormTextarea";

export default function CategoryModal({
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
                slug: editing.slug || "",
                description: editing.description || "",
            });
        } else if (open && !editing) {
            form.resetFields();
        }
    }, [open, editing, form]);

    return (
        <Modal
            open={open}
            title={isEditing ? "Edit Category" : "Create Category"}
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
                    label="Name"
                    name="name"
                    rules={[
                        { required: true, message: "Category name is required" },
                        { min: 2, message: "Name must be at least 2 characters" },
                        { max: 100, message: "Name cannot exceed 100 characters" },
                    ]}
                >
                    <Input placeholder="e.g. Electronics" size="large" />
                </Form.Item>

                <Form.Item
                    label="Slug"
                    name="slug"
                    rules={[
                        { required: true, message: "Slug is required" },
                        {
                            pattern: /^[a-z0-9-]+$/,
                            message: "Slug can only contain lowercase letters, numbers and hyphens",
                        },
                        { min: 2, message: "Slug must be at least 2 characters" },
                        { max: 100, message: "Slug cannot exceed 100 characters" },
                    ]}
                >
                    <Input placeholder="e.g. electronics" size="large" />
                </Form.Item>

                <Form.Item
                    label="Description"
                    name="description"
                    rules={[
                        { max: 500, message: "Description cannot exceed 500 characters" },
                    ]}
                >
                    <FormTextarea placeholder="Optional description" rows={3} />
                </Form.Item>
            </Form>
        </Modal>
    );
}