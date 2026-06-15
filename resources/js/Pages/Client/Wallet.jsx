import { Head, router } from "@inertiajs/react";
import ClientLayout from "@/Layouts/ClientLayout";
import { Card, Row, Col, Typography, Space, Tag, List, Button, Empty } from "antd";
import {
    WalletOutlined, ArrowUpOutlined, ArrowDownOutlined,
    RollbackOutlined, SyncOutlined, ArrowRightOutlined,
} from "@ant-design/icons";

const { Text, Title } = Typography;

const TYPE_CONFIG = {
    credit_purchase: { label: "Top-up", color: "#16a34a", bg: "#f0fdf4", icon: <ArrowUpOutlined /> },
    credit_spend: { label: "Order", color: "#dc2626", bg: "#fef2f2", icon: <ArrowDownOutlined /> },
    revision_charge: { label: "Revision", color: "#d97706", bg: "#fffbeb", icon: <SyncOutlined /> },
    refund: { label: "Refund", color: "#2563eb", bg: "#eff6ff", icon: <RollbackOutlined /> },
};

export default function Wallet({ balance, recentTransactions }) {
    return (
        <ClientLayout title="My Wallet" breadcrumbs={[{ label: "Wallet" }]}>
            <Head title="My Wallet" />

            <Row gutter={[16, 16]}>
                {/* Balance card */}
                <Col xs={24} md={10} lg={8}>
                    <Card
                        style={{
                            border: "2px solid #ede9fe",
                            borderRadius: 12,
                            background: "linear-gradient(135deg, #1e1b4b 0%, #4c1d95 100%)",
                            color: "#fff",
                        }}
                        styles={{ body: { padding: "28px 32px" } }}
                    >
                        <Text style={{ fontSize: 12, color: "#a5b4fc", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                            Available Balance
                        </Text>
                        <div style={{ marginTop: 12, marginBottom: 20 }}>
                            <Title level={1} style={{ color: "#fff", margin: 0, fontWeight: 800, letterSpacing: "-1px" }}>
                                {(balance ?? 0).toLocaleString()}
                            </Title>
                            <Text style={{ fontSize: 14, color: "#a5b4fc" }}>credits</Text>
                        </div>
                        <div style={{
                            background: "rgba(255,255,255,0.1)",
                            borderRadius: 8,
                            padding: "10px 16px",
                            fontSize: 12,
                            color: "#c4b5fd",
                        }}>
                            💡 Contact your admin to top up your credit balance.
                        </div>
                    </Card>
                </Col>

                {/* Recent transactions */}
                <Col xs={24} md={14} lg={16}>
                    <Card
                        title={<Text strong>Recent Transactions</Text>}
                        extra={
                            <Button type="link" size="small" onClick={() => router.visit("/client/transactions")}>
                                View all <ArrowRightOutlined />
                            </Button>
                        }
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                        styles={{ body: { padding: 0 } }}
                    >
                        {(recentTransactions ?? []).length === 0 ? (
                            <div style={{ padding: 32 }}>
                                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No transactions yet" />
                            </div>
                        ) : (
                            <List
                                dataSource={recentTransactions}
                                renderItem={(t) => {
                                    const cfg = TYPE_CONFIG[t.type] ?? { label: t.type, color: "#888", bg: "#f3f4f6", icon: null };
                                    const isPositive = t.credits > 0;
                                    return (
                                        <List.Item style={{ padding: "12px 20px", borderBottom: "1px solid #f5f5f5" }}>
                                            <List.Item.Meta
                                                avatar={
                                                    <div style={{
                                                        width: 36, height: 36, borderRadius: 8,
                                                        background: cfg.bg, color: cfg.color,
                                                        display: "flex", alignItems: "center", justifyContent: "center",
                                                        fontSize: 16,
                                                    }}>
                                                        {cfg.icon}
                                                    </div>
                                                }
                                                title={
                                                    <Space size={6}>
                                                        <Text style={{ fontSize: 13, fontWeight: 600 }}>{cfg.label}</Text>
                                                        {t.order_id && (
                                                            <Tag
                                                                style={{ fontSize: 11, cursor: "pointer" }}
                                                                onClick={() => router.visit(`/client/orders/${t.order_id}`)}
                                                            >
                                                                Order #{t.order_id}
                                                            </Tag>
                                                        )}
                                                    </Space>
                                                }
                                                description={
                                                    <Text style={{ fontSize: 12, color: "#888" }}>
                                                        {t.description ?? ""}
                                                        {t.created_at && (
                                                            <span style={{ marginLeft: 8 }}>
                                                                · {new Date(t.created_at).toLocaleDateString()}
                                                            </span>
                                                        )}
                                                    </Text>
                                                }
                                            />
                                            <Text style={{
                                                fontWeight: 700, fontSize: 15,
                                                color: isPositive ? "#16a34a" : "#dc2626",
                                            }}>
                                                {isPositive ? "+" : ""}{(t.credits ?? 0).toLocaleString()}
                                            </Text>
                                        </List.Item>
                                    );
                                }}
                            />
                        )}
                    </Card>
                </Col>
            </Row>
        </ClientLayout>
    );
}
