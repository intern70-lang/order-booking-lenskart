import { useState } from "react";
import { Link, usePage, router } from "@inertiajs/react";
import {
    Layout, Menu, Avatar, Dropdown, Badge, Typography,
    Space, Button, Breadcrumb,
} from "antd";
import {
    DashboardOutlined, AppstoreOutlined, ShoppingCartOutlined,
    WalletOutlined, BellOutlined, UserOutlined, LogoutOutlined,
    MenuFoldOutlined, MenuUnfoldOutlined, DownOutlined,
    FileTextOutlined, ProfileOutlined,
} from "@ant-design/icons";

const { Sider, Header, Content } = Layout;
const { Text } = Typography;

const NAV_ITEMS = [
    { key: "/client/dashboard", icon: <DashboardOutlined />, label: "Dashboard" },
    { key: "/client/services", icon: <AppstoreOutlined />, label: "Browse Services" },
    { key: "/client/orders", icon: <ShoppingCartOutlined />, label: "My Orders" },
    { key: "/client/wallet", icon: <WalletOutlined />, label: "Wallet" },
    { key: "/client/transactions", icon: <FileTextOutlined />, label: "Transactions" },
    { key: "/client/notifications", icon: <BellOutlined />, label: "Notifications" },
    { key: "/client/profile", icon: <ProfileOutlined />, label: "Profile" },
];

export default function ClientLayout({ children, title, breadcrumbs = [] }) {
    const [collapsed, setCollapsed] = useState(false);
    const { url, props } = usePage();
    const auth = props.auth || {};
    const unreadCount = props.unread_notifications ?? 0;
    const clientCredits = props.client_credits ?? 0;

    const selectedKey =
        NAV_ITEMS.find((item) => url.startsWith(item.key))?.key || "/client/dashboard";

    const userMenuItems = [
        {
            key: "profile",
            icon: <ProfileOutlined />,
            label: <Link href="/client/profile">Profile</Link>,
        },
        { key: "divider", type: "divider" },
        {
            key: "logout",
            icon: <LogoutOutlined />,
            label: (
                <Link href="/logout" method="post" as="button">
                    Logout
                </Link>
            ),
            danger: true,
        },
    ];

    return (
        <Layout style={{ minHeight: "100vh", background: "#f8f9fb" }}>
            <Sider
                collapsible
                collapsed={collapsed}
                onCollapse={setCollapsed}
                trigger={null}
                width={240}
                style={{
                    background: "#1e1b4b",
                    borderRight: "1px solid #2d2a6b",
                    position: "fixed",
                    height: "100vh",
                    left: 0, top: 0, bottom: 0,
                    zIndex: 100,
                    overflow: "auto",
                }}
            >
                {/* Logo */}
                <div style={{
                    height: 56,
                    display: "flex",
                    alignItems: "center",
                    padding: collapsed ? "0 20px" : "0 24px",
                    borderBottom: "1px solid #2d2a6b",
                    gap: 10,
                }}>
                    <div style={{
                        width: 28, height: 28,
                        background: "#818cf8",
                        borderRadius: 6, flexShrink: 0,
                        display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                        <span style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>S</span>
                    </div>
                    {!collapsed && (
                        <Text strong style={{ color: "#e0e7ff", fontSize: 15, letterSpacing: "-0.3px" }}>
                            ServiceHub
                        </Text>
                    )}
                </div>

                {/* Credits pill */}
                {!collapsed && (
                    <div style={{
                        margin: "12px 16px 4px",
                        background: "#2d2a6b",
                        borderRadius: 8,
                        padding: "8px 12px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                    }}>
                        <Text style={{ fontSize: 11, color: "#a5b4fc", fontWeight: 500, textTransform: "uppercase" }}>
                            Credits
                        </Text>
                        <Text style={{ fontSize: 14, fontWeight: 700, color: "#818cf8" }}>
                            {clientCredits.toLocaleString()}
                        </Text>
                    </div>
                )}

                {/* Nav */}
                <Menu
                    mode="inline"
                    selectedKeys={[selectedKey]}
                    items={NAV_ITEMS.map((item) => ({
                        key: item.key,
                        icon: item.icon,
                        label: <Link href={item.key}>{item.label}</Link>,
                    }))}
                    style={{
                        background: "transparent",
                        border: "none",
                        marginTop: 8,
                        padding: "0 8px",
                    }}
                    theme="dark"
                />
            </Sider>

            <Layout style={{ marginLeft: collapsed ? 80 : 240, transition: "margin-left 0.2s" }}>
                {/* Header */}
                <Header style={{
                    position: "sticky", top: 0, zIndex: 99,
                    background: "#fff",
                    borderBottom: "1px solid #f0f0f0",
                    padding: "0 24px", height: 56,
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                }}>
                    <Space>
                        <Button
                            type="text"
                            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                            onClick={() => setCollapsed(!collapsed)}
                            style={{ color: "#666" }}
                        />
                        {breadcrumbs.length > 0 && (
                            <Breadcrumb
                                items={breadcrumbs.map((b) => ({
                                    title: b.href ? <Link href={b.href}>{b.label}</Link> : b.label,
                                }))}
                                style={{ fontSize: 13 }}
                            />
                        )}
                    </Space>

                    <Space size={4}>
                        <Badge count={unreadCount} size="small">
                            <Button
                                type="text"
                                icon={<BellOutlined />}
                                onClick={() => router.visit("/client/notifications")}
                                style={{ color: "#666" }}
                            />
                        </Badge>
                        <Dropdown menu={{ items: userMenuItems }} trigger={["click"]} placement="bottomRight">
                            <Space style={{ cursor: "pointer", padding: "4px 8px", borderRadius: 6 }}>
                                <Avatar size={28} style={{ background: "#1e1b4b", fontSize: 12 }}>
                                    {auth?.user?.name?.[0]?.toUpperCase() || "C"}
                                </Avatar>
                                {!collapsed && (
                                    <>
                                        <Text style={{ fontSize: 13, fontWeight: 500 }}>
                                            {auth?.user?.name || "Client"}
                                        </Text>
                                        <DownOutlined style={{ fontSize: 10, color: "#999" }} />
                                    </>
                                )}
                            </Space>
                        </Dropdown>
                    </Space>
                </Header>

                {/* Content */}
                <Content style={{ padding: 24, minHeight: "calc(100vh - 56px)" }}>
                    {title && (
                        <div style={{ marginBottom: 24 }}>
                            <Text style={{ fontSize: 20, fontWeight: 600, color: "#0a0a0a", letterSpacing: "-0.4px" }}>
                                {title}
                            </Text>
                        </div>
                    )}
                    {children}
                </Content>
            </Layout>
        </Layout>
    );
}
