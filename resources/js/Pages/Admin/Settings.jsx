import { Head, router } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import {
    Card, Form, Input, InputNumber, Switch, Button,
    Typography, Space, Divider, Row, Col, message,
} from "antd";
import { SettingOutlined, SaveOutlined } from "@ant-design/icons";

const { Text, Title } = Typography;

const FIELD_META = {
    platform_name: {
        label: "Platform Name",
        help: "Displayed in the sidebar and emails.",
        type: "string",
    },
    support_email: {
        label: "Support Email",
        help: "Used in outgoing notification emails.",
        type: "string",
    },
    credits_per_dollar: {
        label: "Credits per Dollar",
        help: "Base conversion rate (e.g. 5000 = 5000 credits per $1).",
        type: "int",
    },
    max_revisions_free: {
        label: "Free Revisions",
        help: "Number of revisions included in base order price.",
        type: "int",
    },
    extra_revision_cost: {
        label: "Extra Revision Cost (credits)",
        help: "Credits charged per revision beyond the free limit.",
        type: "int",
    },
    maintenance_mode: {
        label: "Maintenance Mode",
        help: "Disables the client & worker portals when enabled.",
        type: "bool",
    },
};

export default function Settings({ settings, keys }) {
    const [form] = Form.useForm();

    const handleSubmit = (values) => {
        router.put("/admin/settings", values, {
            onSuccess: () => message.success("Settings saved."),
            onError: () => message.error("Failed to save settings."),
            preserveScroll: true,
        });
    };

    const renderField = (key) => {
        const meta = FIELD_META[key] ?? { label: key, type: "string" };

        if (meta.type === "bool") {
            return (
                <Form.Item
                    key={key}
                    name={key}
                    label={meta.label}
                    valuePropName="checked"
                    help={meta.help}
                >
                    <Switch />
                </Form.Item>
            );
        }

        if (meta.type === "int") {
            return (
                <Form.Item key={key} name={key} label={meta.label} help={meta.help}>
                    <InputNumber min={0} style={{ width: "100%" }} />
                </Form.Item>
            );
        }

        return (
            <Form.Item key={key} name={key} label={meta.label} help={meta.help}>
                <Input />
            </Form.Item>
        );
    };

    return (
        <AdminLayout
            title="Settings"
            breadcrumbs={[{ label: "Settings" }]}
        >
            <Head title="Settings" />

            <Row gutter={[24, 24]}>
                <Col xs={24} lg={16} xl={14}>
                    <Card
                        title={
                            <Space>
                                <SettingOutlined />
                                <Text strong>Platform Settings</Text>
                            </Space>
                        }
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                    >
                        <Form
                            form={form}
                            layout="vertical"
                            initialValues={settings}
                            onFinish={handleSubmit}
                        >
                            <Title level={5} style={{ color: "#888", fontWeight: 500, marginBottom: 16 }}>
                                General
                            </Title>
                            {renderField("platform_name")}
                            {renderField("support_email")}

                            <Divider />

                            <Title level={5} style={{ color: "#888", fontWeight: 500, marginBottom: 16 }}>
                                Credit System
                            </Title>
                            {renderField("credits_per_dollar")}
                            {renderField("max_revisions_free")}
                            {renderField("extra_revision_cost")}

                            <Divider />

                            <Title level={5} style={{ color: "#888", fontWeight: 500, marginBottom: 16 }}>
                                System
                            </Title>
                            {renderField("maintenance_mode")}

                            <div style={{ marginTop: 24 }}>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    icon={<SaveOutlined />}
                                    style={{ background: "#0a0a0a", borderColor: "#0a0a0a" }}
                                >
                                    Save Settings
                                </Button>
                            </div>
                        </Form>
                    </Card>
                </Col>

                <Col xs={24} lg={8} xl={10}>
                    <Card
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                        styles={{ body: { padding: "16px 20px" } }}
                    >
                        <Text strong style={{ fontSize: 13 }}>About these settings</Text>
                        <ul style={{ marginTop: 12, paddingLeft: 16, fontSize: 13, color: "#666", lineHeight: 2 }}>
                            <li><b>Maintenance Mode</b> — shows a "coming soon" page to clients and workers.</li>
                            <li><b>Credits per Dollar</b> — used as the default conversion hint. Actual rates are set per Credit Package.</li>
                            <li><b>Free Revisions</b> — orders include this many revisions at no extra charge.</li>
                            <li><b>Extra Revision Cost</b> — deducted from client wallet for each paid revision.</li>
                        </ul>
                    </Card>
                </Col>
            </Row>
        </AdminLayout>
    );
}
