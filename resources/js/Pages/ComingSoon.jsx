import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Typography, Button, Space } from 'antd';
import { RocketOutlined, LogoutOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

export default function ComingSoon() {
    const { props } = usePage();
    const user = props?.auth?.user;

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
            padding: 24,
        }}>
            <div style={{
                textAlign: 'center',
                maxWidth: 520,
                padding: '48px 40px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 16,
                backdropFilter: 'blur(12px)',
            }}>
                <div style={{
                    width: 80, height: 80,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #667eea, #764ba2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 24px',
                    boxShadow: '0 8px 32px rgba(102, 126, 234, 0.3)',
                }}>
                    <RocketOutlined style={{ fontSize: 36, color: '#fff' }} />
                </div>

                <Title level={2} style={{ color: '#fff', marginBottom: 8, letterSpacing: '-0.5px' }}>
                    Portal Coming Soon
                </Title>

                <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 15, display: 'block', lineHeight: 1.7, marginBottom: 32 }}>
                    {user?.name ? `Welcome, ${user.name}! ` : ''}
                    We're building something amazing. Your portal is currently under
                    development and will be available soon.
                </Text>

                <Space direction="vertical" size={12} style={{ width: '100%' }}>
                    <Link href="/logout" method="post" as="button" style={{ all: 'unset', width: '100%' }}>
                        <Button
                            icon={<LogoutOutlined />}
                            size="large"
                            style={{
                                width: '100%',
                                background: 'rgba(255,255,255,0.08)',
                                borderColor: 'rgba(255,255,255,0.15)',
                                color: '#fff',
                                height: 44,
                                borderRadius: 8,
                            }}
                        >
                            Sign Out
                        </Button>
                    </Link>
                </Space>
            </div>
        </div>
    );
}
