import { useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
// import { Inertia } from '@inertiajs/inertia';
import { Card, Form, Input, Button, Typography, Alert, Space } from 'antd';

const { Title, Text } = Typography;

export default function Login() {
    const form = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const onFinish = (values) => {
        form.transform((data) => ({
            ...data,
            email: data.email,
            password: data.password,
            remember: !!data.remember,
        }));

        form.post('/login', {
            onFinish: () => { },
        });
    };

    return (
        <>
            <Head title="Login" />
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: '#f5f5f5' }}>
                <Card style={{ width: 420, borderRadius: 12 }}>
                    <div style={{ marginBottom: 16 }}>
                        <Title level={3} style={{ margin: 0 }}>ServiceHub</Title>
                        <Text type="secondary">Sign in to your portal</Text>
                    </div>

                    {form.hasErrors && (
                        <Alert type="error" showIcon style={{ marginBottom: 16 }} message="Login failed" />
                    )}

                    <Form layout="vertical" onFinish={onFinish} requiredMark={false}>
                        <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email' }]}>
                            <Input
                                value={form.data.email}
                                onChange={(e) => form.setData('email', e.target.value)}
                                placeholder="name@company.com"
                            />
                        </Form.Item>

                        <Form.Item label="Password" name="password" rules={[{ required: true }]}>
                            <Input.Password
                                value={form.data.password}
                                onChange={(e) => form.setData('password', e.target.value)}
                                placeholder="••••••••"
                            />
                        </Form.Item>

                        <Form.Item>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={form.processing}
                                block
                                style={{ borderRadius: 8 }}
                            >
                                Sign in
                            </Button>
                        </Form.Item>

                    <div style={{ textAlign: 'center', marginTop: 16 }}>
                        <Text type="secondary">Don't have an account? </Text>
                        <Link href="/register">Register</Link>
                    </div>
                    </Form>
                </Card>
            </div>
        </>
    );
}

