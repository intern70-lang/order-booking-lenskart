import { useState } from "react";
import { Head, router } from "@inertiajs/react";
import WorkerLayout from "@/Layouts/WorkerLayout";
import {
    Row, Col, Card, Form, Input, InputNumber, Button,
    Typography, Divider, Space, Select, Checkbox,
} from "antd";
import { UserOutlined, LockOutlined, SaveOutlined, FireOutlined } from "@ant-design/icons";

const { Text } = Typography;
const { TextArea } = Input;

export default function Profile({ profile, skillGroups }) {
    const [profileForm] = Form.useForm();
    const [passwordForm] = Form.useForm();

    // Build flat skill options for the selected skill group
    const [selectedGroupId, setSelectedGroupId] = useState(profile?.skill_group_id ?? null);

    const groupSkills = skillGroups
        ?.find((g) => g.id === selectedGroupId)
        ?.skills ?? [];

    const handleProfileSubmit = (values) => {
        router.put("/worker/profile", values, {
            preserveScroll: true,
            onSuccess: () => profileForm.setFieldsValue(values),
        });
    };

    const handlePasswordSubmit = (values) => {
        router.put("/worker/profile/password", values, {
            preserveScroll: true,
            onSuccess: () => passwordForm.resetFields(),
        });
    };

    const groupOptions = (skillGroups ?? []).map((g) => ({
        value: g.id,
        label: g.name,
    }));

    return (
        <WorkerLayout title="Profile" breadcrumbs={[{ label: "Profile" }]}>
            <Head title="Profile" />

            <Row gutter={[24, 24]}>
                {/* Personal info + worker details */}
                <Col xs={24} lg={15}>
                    <Card
                        title={
                            <Space>
                                <UserOutlined />
                                <Text strong>Personal &amp; Professional Info</Text>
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
                            {/* Personal */}
                            <Text style={{ fontSize: 12, color: "#888", fontWeight: 500, textTransform: "uppercase", display: "block", marginBottom: 12 }}>
                                Personal
                            </Text>

                            <Row gutter={12}>
                                <Col xs={24} sm={14}>
                                    <Form.Item name="name" label="Full Name"
                                        rules={[{ required: true, message: "Name is required" }]}>
                                        <Input placeholder="Your full name" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={10}>
                                    <Form.Item name="phone" label="Phone">
                                        <Input placeholder="+1 234 567 8900" />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Form.Item label="Email">
                                <Input value={profile?.email} disabled style={{ background: "#f9f9f9" }} />
                                <Text style={{ fontSize: 11, color: "#aaa" }}>
                                    Email cannot be changed.
                                </Text>
                            </Form.Item>

                            <Divider />

                            {/* Professional */}
                            <Text style={{ fontSize: 12, color: "#888", fontWeight: 500, textTransform: "uppercase", display: "block", marginBottom: 12 }}>
                                Professional
                            </Text>

                            <Form.Item name="bio" label="Bio">
                                <TextArea rows={3} placeholder="Tell clients about your expertise…" />
                            </Form.Item>

                            <Row gutter={12}>
                                <Col xs={24} sm={12}>
                                    <Form.Item name="experience_years" label="Years of Experience">
                                        <InputNumber min={0} max={50} style={{ width: "100%" }} placeholder="0" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item name="portfolio_url" label="Portfolio URL"
                                        rules={[{ type: "url", message: "Enter a valid URL" }]}>
                                        <Input placeholder="https://yourportfolio.com" />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Divider />

                            {/* Skills */}
                            <Text style={{ fontSize: 12, color: "#888", fontWeight: 500, textTransform: "uppercase", display: "block", marginBottom: 12 }}>
                                Skills
                            </Text>

                            <Form.Item name="skill_group_id" label="Skill Group">
                                <Select
                                    placeholder="Select a skill group"
                                    allowClear
                                    options={groupOptions}
                                    onChange={(val) => {
                                        setSelectedGroupId(val ?? null);
                                        profileForm.setFieldValue("selected_skills", []);
                                    }}
                                />
                            </Form.Item>

                            {groupSkills.length > 0 && (
                                <Form.Item name="selected_skills" label="Skills">
                                    <Checkbox.Group>
                                        <Row gutter={[8, 8]}>
                                            {groupSkills.map((skill) => (
                                                <Col xs={12} sm={8} key={skill.id}>
                                                    <Checkbox value={skill.id}>{skill.name}</Checkbox>
                                                </Col>
                                            ))}
                                        </Row>
                                    </Checkbox.Group>
                                </Form.Item>
                            )}

                            <Button
                                type="primary"
                                htmlType="submit"
                                icon={<SaveOutlined />}
                                style={{ background: "#0f172a", borderColor: "#0f172a" }}
                            >
                                Save Profile
                            </Button>
                        </Form>
                    </Card>
                </Col>

                {/* Change password */}
                <Col xs={24} lg={9}>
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
                                <Input.Password />
                            </Form.Item>

                            <Form.Item name="password" label="New Password"
                                rules={[{ required: true, min: 8, message: "At least 8 characters" }]}>
                                <Input.Password />
                            </Form.Item>

                            <Form.Item
                                name="password_confirmation"
                                label="Confirm New Password"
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
                                ]}
                            >
                                <Input.Password />
                            </Form.Item>

                            <Button
                                type="primary"
                                htmlType="submit"
                                icon={<LockOutlined />}
                                style={{ background: "#0f172a", borderColor: "#0f172a" }}
                            >
                                Update Password
                            </Button>
                        </Form>
                    </Card>

                    {/* Status info card */}
                    {profile?.status && (
                        <Card
                            style={{
                                marginTop: 16,
                                border: "1px solid #f0f0f0",
                                borderRadius: 10,
                                background: profile.status === "active" ? "#f0fdf4" : "#fef2f2",
                            }}
                            styles={{ body: { padding: "14px 18px" } }}
                        >
                            <Space>
                                <FireOutlined style={{ color: profile.status === "active" ? "#16a34a" : "#dc2626" }} />
                                <div>
                                    <Text style={{ fontSize: 12, color: "#888" }}>Account Status</Text>
                                    <div>
                                        <Text strong style={{
                                            color: profile.status === "active" ? "#16a34a" : "#dc2626",
                                            textTransform: "capitalize",
                                        }}>
                                            {profile.status}
                                        </Text>
                                    </div>
                                </div>
                            </Space>
                        </Card>
                    )}
                </Col>
            </Row>
        </WorkerLayout>
    );
}
