import React from "react";
import { Modal, Form, Select, InputNumber, Input } from "antd";
import FormTextarea from "./FormTextarea";

export default function ServiceModal({
    open,
    onCancel,
    onSubmit,
    processing,
    editing = null,
    categories = [],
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
                category_id: editing.category_id || null,
                name: editing.name || "",
                slug: editing.slug || "",
                price: editing.price || 0,
                status: editing.status || "active",
                description: editing.description || "",
            });
        } else if (open && !editing) {
            form.resetFields();
        }
    }, [open, editing, form]);

    return (
        <Modal
            open={open}
            title={isEditing ? "Edit Service" : "Create Service"}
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
                    label="Category"
                    name="category_id"
                    rules={[{ required: true, message: "Please select a category" }]}
                >
                    <Select
                        placeholder="Select a category"
                        options={categories.map((c) => ({ value: c.id, label: c.name }))}
                    />
                </Form.Item>

                <Form.Item
                    label="Name"
                    name="name"
                    rules={[
                        { required: true, message: "Service name is required" },
                        { min: 2, message: "Name must be at least 2 characters" },
                        { max: 100, message: "Name cannot exceed 100 characters" },
                    ]}
                >
                    <Input placeholder="e.g. Screen Replacement" size="large" />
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
                    <Input placeholder="e.g. screen-replacement" size="large" />
                </Form.Item>

                <Form.Item
                    label="Price"
                    name="price"
                    rules={[
                        { required: true, message: "Price is required" },
                        { type: "number", message: "Please enter a valid price" },
                        { min: 0, message: "Price cannot be negative" },
                    ]}
                >
                    <InputNumber
                        min={0}
                        precision={2}
                        style={{ width: "100%" }}
                        prefix="₹"
                        size="large"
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
                    label="Description"
                    name="description"
                    rules={[
                        { max: 500, message: "Description cannot exceed 500 characters" },
                    ]}
                >
                    <FormTextarea placeholder="Optional service description" rows={3} />
                </Form.Item>
            </Form>
        </Modal>
    );
}