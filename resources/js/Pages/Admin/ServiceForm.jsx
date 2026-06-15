import React, { useState, useMemo } from "react";
import { usePage, router } from "@inertiajs/react";
import AdminLayout from "../../Layouts/AdminLayout";
import DynamicFormBuilder from "../../Components/FormBuilder/DynamicFormBuilder";
import {
    Typography,
    Tabs,
    Card,
    Form,
    Input,
    Button,
    Space,
    Switch,
    InputNumber,
    Divider,
    Select,
    Upload,
    Row,
    Col,
} from "antd";
import {
    SaveOutlined,
    PlusOutlined,
    DeleteOutlined,
    ArrowUpOutlined,
    ArrowDownOutlined,
    UploadOutlined,
} from "@ant-design/icons";
import useFlashMessage from "../../Hooks/useFlashMessage";

const { Title, Text } = Typography;

export default function ServiceForm() {
    useFlashMessage();

    const { service, steps, template, categories, skillGroups } =
        usePage().props;
    const isEditing = !!service;

    const [form] = Form.useForm();
    const [activeTab, setActiveTab] = useState("basic");
    const [processing, setProcessing] = useState(false);
    const [schemaFields, setSchemaFields] = useState(template?.fields || []);
    const [imageFile, setImageFile] = useState(null); // actual File object
    const [imagePreview, setImagePreview] = useState(service?.service_image_url || null);

    const initialSteps = (steps || []).map((s) => ({
        ...s,
        id: s.id ? String(s.id) : `temp_${Date.now()}`,
        options: (s.options || []).map((o) => ({
            ...o,
            id: o.id ? String(o.id) : `temp_${Date.now()}`,
        })),
    }));

    const handleFormSubmit = (values) => {
        setProcessing(true);

        // Build payload — Inertia supports File objects when forceFormData is true
        const payload = {
            ...values,
            steps: (values.steps || []).map((s, i) => ({
                ...s,
                sort_order: i,
                options: (s.options || []).map((o, j) => ({
                    ...o,
                    sort_order: j,
                })),
            })),
            fields: schemaFields.map((f, i) => ({ ...f, sort_order: i })),
        };

        // Only attach file if user chose one
        if (imageFile) {
            payload.service_image = imageFile;
        }

        const options = {
            forceFormData: true,
            preserveScroll: true,
            onFinish: () => setProcessing(false),
        };

        if (isEditing) {
            router.post(
                window.route("admin.services.update", service.id),
                { _method: "PUT", ...payload },
                options,
            );
        } else {
            router.post(window.route("admin.services.store"), payload, options);
        }
    };

    const groupedSkills = useMemo(() => {
        return (skillGroups || []).map((group) => ({
            label: group.name,
            options: group.skills.map((skill) => ({
                label: skill.name,
                value: skill.id,
            })),
        }));
    }, [skillGroups]);

    // Update slug automatically from name if creating
    const handleNameChange = (e) => {
        if (!isEditing) {
            const val = e.target.value;
            form.setFieldsValue({
                slug: val
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/(^-|-$)/g, ""),
            });
        }
    };

    const items = [
        {
            key: "basic",
            label: "Basic Information",
            children: (
                <div style={{ maxWidth: 800 }}>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                label="Category"
                                name="category_id"
                                rules={[{ required: true }]}
                            >
                                <Select
                                    options={categories.map((c) => ({
                                        value: c.id,
                                        label: c.name,
                                    }))}
                                    placeholder="Select Category"
                                />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                label="Service Name"
                                name="name"
                                rules={[{ required: true }]}
                            >
                                <Input
                                    onChange={handleNameChange}
                                    placeholder="e.g. Video Editing"
                                />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                label="Slug (URL Friendly)"
                                name="slug"
                                rules={[{ required: true }]}
                            >
                                <Input placeholder="e.g. video-editing" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="Status" name="status">
                                <Select
                                    options={[
                                        { value: "active", label: "Active" },
                                        {
                                            value: "inactive",
                                            label: "Inactive",
                                        },
                                    ]}
                                />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item label="Service Description" name="description">
                        <Input.TextArea
                            rows={4}
                            placeholder="Detailed description of what the client gets..."
                        />
                    </Form.Item>

                    <Form.Item label="Service Image">
                        {imagePreview && (
                            <div style={{ marginBottom: 12 }}>
                                <img
                                    src={imagePreview}
                                    alt="Service"
                                    style={{
                                        width: 120,
                                        height: 80,
                                        objectFit: "cover",
                                        borderRadius: 6,
                                        border: "1px solid #f0f0f0",
                                    }}
                                />
                            </div>
                        )}
                        <Upload
                            name="service_image"
                            listType="picture"
                            maxCount={1}
                            beforeUpload={(file) => {
                                setImageFile(file);
                                setImagePreview(URL.createObjectURL(file));
                                return false; // prevent auto-upload
                            }}
                            onRemove={() => {
                                setImageFile(null);
                                setImagePreview(service?.service_image_url || null);
                            }}
                        >
                            <Button icon={<UploadOutlined />}>
                                {imagePreview ? "Change Image" : "Choose File"}
                            </Button>
                        </Upload>
                        <Text
                            type="secondary"
                            style={{ display: "block", marginTop: 8 }}
                        >
                            Optional: Upload an image to showcase this service.
                        </Text>
                    </Form.Item>

                    <Divider />
                    <Title level={5}>Pricing & Delivery (Credits)</Title>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                label="Base Credit Cost"
                                name="base_credit_cost"
                                rules={[{ required: true }]}
                            >
                                <InputNumber
                                    style={{ width: "100%" }}
                                    min={0}
                                    placeholder="e.g. 500"
                                />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                label="Delivery Days"
                                name="delivery_days"
                                rules={[{ required: true }]}
                            >
                                <InputNumber
                                    style={{ width: "100%" }}
                                    min={1}
                                    placeholder="e.g. 3"
                                />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                label="Free Revisions"
                                name="free_revisions"
                                rules={[{ required: true }]}
                            >
                                <InputNumber
                                    style={{ width: "100%" }}
                                    min={0}
                                    placeholder="e.g. 1"
                                />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                label="Extra Revision Cost (Credits)"
                                name="extra_revision_cost"
                                rules={[{ required: true }]}
                            >
                                <InputNumber
                                    style={{ width: "100%" }}
                                    min={0}
                                    placeholder="e.g. 50"
                                />
                            </Form.Item>
                        </Col>
                    </Row>
                </div>
            ),
        },
        {
            key: "builder",
            label: "Form Builder / Steps",
            children: (
                <div>
                    <Text
                        type="secondary"
                        style={{ display: "block", marginBottom: 16 }}
                    >
                        Build the multi-step form clients will fill out when
                        ordering. Define your pricing options here, and then any
                        custom text fields in the dynamic schema builder below.
                    </Text>

                    <Card
                        title="Pricing Steps & Options"
                        style={{ marginBottom: 24 }}
                    >
                        <Form.List name="steps">
                            {(fields, { add, remove, move }) => (
                                <div
                                    style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        rowGap: 16,
                                    }}
                                >
                                    {fields.map((field, index) => (
                                        <Card
                                            size="small"
                                            title={`Step ${index + 1}`}
                                            key={field.key}
                                            extra={
                                                <Space>
                                                    <Button
                                                        type="text"
                                                        onClick={() =>
                                                            move(
                                                                index,
                                                                index - 1,
                                                            )
                                                        }
                                                        disabled={index === 0}
                                                        icon={
                                                            <ArrowUpOutlined />
                                                        }
                                                    />
                                                    <Button
                                                        type="text"
                                                        onClick={() =>
                                                            move(
                                                                index,
                                                                index + 1,
                                                            )
                                                        }
                                                        disabled={
                                                            index ===
                                                            fields.length - 1
                                                        }
                                                        icon={
                                                            <ArrowDownOutlined />
                                                        }
                                                    />
                                                    <Button
                                                        type="text"
                                                        danger
                                                        onClick={() =>
                                                            remove(field.name)
                                                        }
                                                        icon={
                                                            <DeleteOutlined />
                                                        }
                                                    >
                                                        Remove
                                                    </Button>
                                                </Space>
                                            }
                                        >
                                            <Form.Item
                                                name={[field.name, "id"]}
                                                hidden
                                            >
                                                <Input />
                                            </Form.Item>
                                            <Row gutter={16}>
                                                <Col span={12}>
                                                    <Form.Item
                                                        name={[
                                                            field.name,
                                                            "name",
                                                        ]}
                                                        label="Step Name"
                                                        rules={[
                                                            { required: true },
                                                        ]}
                                                    >
                                                        <Input placeholder="e.g. Video Type" />
                                                    </Form.Item>
                                                </Col>
                                                <Col span={8}>
                                                    <Form.Item
                                                        name={[
                                                            field.name,
                                                            "type",
                                                        ]}
                                                        label="Type"
                                                    >
                                                        <Select>
                                                            <Select.Option value="radio">
                                                                Single Select
                                                                (Toggle/Radio)
                                                            </Select.Option>
                                                            <Select.Option value="select">
                                                                Dropdown
                                                            </Select.Option>
                                                        </Select>
                                                    </Form.Item>
                                                </Col>
                                                <Col span={4}>
                                                    <Form.Item
                                                        name={[
                                                            field.name,
                                                            "is_required",
                                                        ]}
                                                        label="Required Step"
                                                        valuePropName="checked"
                                                    >
                                                        <Switch />
                                                    </Form.Item>
                                                </Col>
                                            </Row>

                                            <Form.Item
                                                name={[
                                                    field.name,
                                                    "description",
                                                ]}
                                                label="Description (Optional)"
                                            >
                                                <Input placeholder="Help text shown to clients" />
                                            </Form.Item>

                                            <Divider
                                                style={{ margin: "8px 0" }}
                                                orientation="left"
                                                plain
                                            >
                                                Options
                                            </Divider>

                                            <Form.List
                                                name={[field.name, "options"]}
                                            >
                                                {(
                                                    optFields,
                                                    {
                                                        add: addOpt,
                                                        remove: removeOpt,
                                                        move: moveOpt,
                                                    },
                                                ) => (
                                                    <>
                                                        {optFields.map(
                                                            (
                                                                optField,
                                                                optIndex,
                                                            ) => (
                                                                <Space
                                                                    key={
                                                                        optField.key
                                                                    }
                                                                    style={{
                                                                        display:
                                                                            "flex",
                                                                        marginBottom: 8,
                                                                    }}
                                                                    align="baseline"
                                                                    wrap
                                                                >
                                                                    <Form.Item
                                                                        name={[
                                                                            optField.name,
                                                                            "id",
                                                                        ]}
                                                                        hidden
                                                                    >
                                                                        <Input />
                                                                    </Form.Item>
                                                                    <Form.Item
                                                                        name={[
                                                                            optField.name,
                                                                            "label",
                                                                        ]}
                                                                        rules={[
                                                                            {
                                                                                required: true,
                                                                            },
                                                                        ]}
                                                                    >
                                                                        <Input placeholder="Label *" />
                                                                    </Form.Item>
                                                                    <Form.Item
                                                                        name={[
                                                                            optField.name,
                                                                            "description",
                                                                        ]}
                                                                    >
                                                                        <Input placeholder="Description" />
                                                                    </Form.Item>
                                                                    <Form.Item
                                                                        name={[
                                                                            optField.name,
                                                                            "credit_cost",
                                                                        ]}
                                                                        rules={[
                                                                            {
                                                                                required: true,
                                                                            },
                                                                        ]}
                                                                    >
                                                                        <InputNumber
                                                                            placeholder="0"
                                                                            min={
                                                                                0
                                                                            }
                                                                        />
                                                                    </Form.Item>
                                                                    <Form.Item
                                                                        name={[
                                                                            optField.name,
                                                                            "is_default",
                                                                        ]}
                                                                        valuePropName="checked"
                                                                    >
                                                                        <Switch
                                                                            checkedChildren="Default"
                                                                            unCheckedChildren="Default"
                                                                        />
                                                                    </Form.Item>
                                                                    <Button
                                                                        type="text"
                                                                        onClick={() =>
                                                                            moveOpt(
                                                                                optIndex,
                                                                                optIndex -
                                                                                    1,
                                                                            )
                                                                        }
                                                                        disabled={
                                                                            optIndex ===
                                                                            0
                                                                        }
                                                                        icon={
                                                                            <ArrowUpOutlined />
                                                                        }
                                                                    />
                                                                    <Button
                                                                        type="text"
                                                                        onClick={() =>
                                                                            moveOpt(
                                                                                optIndex,
                                                                                optIndex +
                                                                                    1,
                                                                            )
                                                                        }
                                                                        disabled={
                                                                            optIndex ===
                                                                            optFields.length -
                                                                                1
                                                                        }
                                                                        icon={
                                                                            <ArrowDownOutlined />
                                                                        }
                                                                    />
                                                                    <Button
                                                                        type="text"
                                                                        danger
                                                                        onClick={() =>
                                                                            removeOpt(
                                                                                optField.name,
                                                                            )
                                                                        }
                                                                        icon={
                                                                            <DeleteOutlined />
                                                                        }
                                                                    />
                                                                </Space>
                                                            ),
                                                        )}
                                                        <Button
                                                            type="dashed"
                                                            onClick={() =>
                                                                addOpt({
                                                                    id: `temp_${Date.now()}_${Math.random()}`,
                                                                    label: "",
                                                                    description:
                                                                        "",
                                                                    credit_cost: 0,
                                                                    is_default: false,
                                                                })
                                                            }
                                                            icon={
                                                                <PlusOutlined />
                                                            }
                                                        >
                                                            Add Option
                                                        </Button>
                                                    </>
                                                )}
                                            </Form.List>
                                        </Card>
                                    ))}

                                    <Button
                                        type="dashed"
                                        onClick={() =>
                                            add({
                                                id: `temp_${Date.now()}`,
                                                name: "",
                                                type: "radio",
                                                is_required: true,
                                                options: [],
                                            })
                                        }
                                        block
                                        icon={<PlusOutlined />}
                                    >
                                        Add Step
                                    </Button>
                                </div>
                            )}
                        </Form.List>
                    </Card>

                    <Title level={5}>Custom Fields Schema</Title>
                    <Text
                        type="secondary"
                        style={{ display: "block", marginBottom: 16 }}
                    >
                        Use this area to add text inputs, file uploads, etc., to
                        your service.
                    </Text>
                    {/* Notice we pass a dummy onSave so it doesn't break, and use onFieldsChange to sync state if we modify the component. For now, since we haven't added an onChange to DynamicFormBuilder, we will pass a wrapped onSave that just syncs state. Actually, let's just make the user save it using the main save button. Wait, if DynamicFormBuilder doesn't expose its current state, we need to add onChange to it! */}
                    {/* <div
                        style={{
                            height: 600,
                            border: "1px solid #f0f0f0",
                            borderRadius: 8,
                            overflow: "hidden",
                        }}
                    > */}
                    <DynamicFormBuilder
                        initialFields={schemaFields}
                        onSave={(fields) => {
                            setSchemaFields(fields);
                            alert(
                                "Schema fields prepared! Remember to click 'Save Service' to commit.",
                            );
                        }}
                        processing={false}
                    />
                    {/* </div> */}
                </div>
            ),
        },
        {
            key: "skills",
            label: "Required Skills",
            children: (
                <div style={{ maxWidth: 800 }}>
                    <Text
                        type="secondary"
                        style={{ display: "block", marginBottom: 16 }}
                    >
                        Select the skills a freelancer needs to perform this
                        service. Only freelancers with matching skills will see
                        orders for this service.
                    </Text>

                    <Form.Item name="skills" label="Required Skills">
                        <Select
                            mode="multiple"
                            style={{ width: "100%" }}
                            placeholder="Select required skills"
                            options={groupedSkills}
                        />
                    </Form.Item>
                </div>
            ),
        },
    ];

    return (
        <AdminLayout
            // title={
            //     isEditing ? `Edit Service: ${service.name}` : "Create Service"
            // }
            breadcrumbs={[
                {
                    label: "Services",
                    href: window.route("admin.services.index"),
                },
                { label: isEditing ? service.name : "New Service" },
            ]}
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={handleFormSubmit}
                initialValues={{
                    ...service,
                    steps: initialSteps,
                    skills: service?.skills?.map((s) => s.id) || [],
                    status: service?.status || "active",
                    base_credit_cost: service?.base_credit_cost || 0,
                    delivery_days: service?.delivery_days || 1,
                    free_revisions: service?.free_revisions || 0,
                    extra_revision_cost: service?.extra_revision_cost || 0,
                }}
            >
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 16,
                    }}
                >
                    <div>
                        <Title level={4}>
                            {isEditing ? "Edit Service" : "Create New Service"}
                        </Title>
                        <Text type="secondary">
                            Configure details, steps, and required skills.
                        </Text>
                    </div>
                    <Space>
                        <Button
                            onClick={() =>
                                router.visit(
                                    window.route("admin.services.index"),
                                )
                            }
                        >
                            Cancel
                        </Button>
                        <Button
                            type="primary"
                            htmlType="submit"
                            icon={<SaveOutlined />}
                            loading={processing}
                        >
                            {isEditing ? "Update Service" : "Create Service"}
                        </Button>
                    </Space>
                </div>

                <Tabs
                    activeKey={activeTab}
                    onChange={setActiveTab}
                    items={items}
                    type="card"
                    style={{
                        background: "#fff",
                        padding: 20,
                        borderRadius: 8,
                        border: "1px solid #f0f0f0",
                    }}
                />
            </Form>
        </AdminLayout>
    );
}
