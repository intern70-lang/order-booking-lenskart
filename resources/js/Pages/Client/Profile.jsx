import { Head, router } from "@inertiajs/react";
import ClientLayout from "@/Layouts/ClientLayout";
import {
    Card, Row, Col, Form, Input, Button, Typography, Divider, Space,
} from "antd";
import { UserOutlined, LockOutlined, SaveOutlined } from "@ant-design/icons";

const { Text, Title } = Typography;

export default function Profile({ profile }) {
    const [profileForm] = Form.useForm();
    const [passwordForm] = Form.useForm();

    const handleProfileSubmit = (values) => {
        router.put("/client/profile", values, {
            preserveScroll: true,
            onSuccess: () => profileForm.setFieldsValue(values),
        });
    };

    const handlePasswordSubmit = (values) => {
        router.put("/client/profile/password", values, {
            preserveScroll: true,
            onSuccess: () => passwordForm.resetFields(),
        });
    };

    return (
        <ClientLayout title="Profile" breadcrumbs={[{ label: "Profile" }]}>
            <Head title="Profile" />

            <Row gutter={[24, 24]}>
                {/* Profile info */}
                <Col xs={24} lg={14}>
                    <Card
                        title={
                            <Space>
                                <UserOutlined />
                                <Text strong>Personal Information</Text>
                            </Space>
                        }
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                    >
                        <Form
                            form={profileForm}
                            layout="vertical"
                            initialValues={profile}
                            onFinish={handleProfileSubmit}
                        >
                            <Form.Item name="name" label="Full Name"
                                rules={[{ required: true, message: "Name is required" }]}>
                                <Input placeholder="Your full name" />
                            </Form.Item>

                            <Form.Item label="Email">
                                <Input value={profile?.email} disabled
                                    style={{ background: "#f9f9f9" }} />
                                <Text style={{ fontSize: 11, color: "#aaa" }}>
                                    Email cannot be changed. Contact support if needed.
                                </Text>
                            </Form.Item>

                            <Form.Item name="phone" label="Phone (optional)">
                                <Input placeholder="+1 234 567 8900" />
                            </Form.Item>

                            <Button
                                type="primary"
                                htmlType="submit"
                                icon={<SaveOutlined />}
                                style={{ background: "#1e1b4b", borderColor: "#1e1b4b" }}
                            >
                                Save Changes
                            </Button>
                        </Form>
                    </Card>
                </Col>

                {/* Change password */}
                <Col xs={24} lg={10}>
                    <Card
                        title={
                            <Space>
                                <LockOutlined />
                                <Text strong>Change Password</Text>
                            </Space>
                        }
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                    >
                        <Form
                            form={passwordForm}
                            layout="vertical"
                            onFinish={handlePasswordSubmit}
                        >
                            <Form.Item name="current_password" label="Current Password"
                                rules={[{ required: true, message: "Required" }]}>
                                <Input.Password placeholder="Current password" />
                            </Form.Item>

                            <Form.Item name="password" label="New Password"
                                rules={[{ required: true, min: 8, message: "At least 8 characters" }]}>
                                <Input.Password placeholder="New password" />
                            </Form.Item>

                            <Form.Item name="password_confirmation" label="Confirm New Password"
                                dependencies={["password"]}
                                rules={[
                                    { required: true, message: "Required" },
                                    ({ getFieldValue }) => ({
                                        validator(_, value) {
                                            if (!value || getFieldValue("password") === value) {
                                                return Promise.resolve();
                                            }
                                            return Promise.reject(new Error("Passwords don't match"));
                                        },
                                    }),
                                ]}>
                                <Input.Password placeholder="Confirm new password" />
                            </Form.Item>

                            <Button
                                type="primary"
                                htmlType="submit"
                                icon={<LockOutlined />}
                                style={{ background: "#1e1b4b", borderColor: "#1e1b4b" }}
                            >
                                Update Password
                            </Button>
                        </Form>
                    </Card>
                </Col>
            </Row>
        </ClientLayout>
    );
}
