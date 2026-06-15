import { useState } from "react";
import { Link, usePage, router } from "@inertiajs/react";
import {
    Layout, Menu, Avatar, Dropdown, Badge, Typography,
    Space, Button, Breadcrumb,
} from "antd";
import {
    DashboardOutlined, ShoppingCartOutlined, CheckCircleOutlined,
    BellOutlined, ProfileOutlined, LogoutOutlined,
    MenuFoldOutlined, MenuUnfoldOutlined, DownOutlined,
    FireOutlined,
} from "@ant-design/icons";

const { Sider, Header, Content } = Layout;
const { Text } = Typography;

const NAV_ITEMS = [
    { key: "/worker/dashboard", icon: <DashboardOutlined />, label: "Dashboard" },
    { key: "/worker/orders", icon: <ShoppingCartOutlined />, label: "Assigned Orders" },
    { key: "/worker/orders/completed", icon: <CheckCircleOutlined />, label: "Completed" },
    { key: "/worker/notifications", icon: <BellOutlined />, label: "Notifications" },
    { key: "/worker/profile", icon: <ProfileOutlined />, label: "Profile" },
];

export default function WorkerLayout({ children, title, breadcrumbs = [] }) {
    const [collapsed, setCollapsed] = useState(false);
    const { url, props } = usePage();
    const auth = props.auth || {};
    const unreadCount = props.unread_notifications ?? 0;

    // Match longest prefix first so /worker/orders/completed doesn't match /worker/orders
    const selectedKey = [...NAV_ITEMS]
        .sort((a, b) => b.key.length - a.key.length)
        .find((item) => url.startsWith(item.key))?.key ?? "/worker/dashboard";

    const userMenuItems = [
        {
            key: "profile",
            icon: <ProfileOutlined />,
            label: <Link href="/worker/profile">Profile</Link>,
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
        <Layout style={{ minHeight: "100vh", background: "#f5f7fa" }}>
            <Sider
                collapsible
                collapsed={collapsed}
                onCollapse={setCollapsed}
                trigger={null}
                width={240}
                style={{
                    background: "#0f172a",
                    borderRight: "1px solid #1e293b",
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
                    borderBottom: "1px solid #1e293b",
                    gap: 10,
                }}>
                    <div style={{
                        width: 28, height: 28,
                        background: "#38bdf8",
                        borderRadius: 6, flexShrink: 0,
                        display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                        <FireOutlined style={{ fontSize: 14, color: "#0f172a" }} />
                    </div>
                    {!collapsed && (
                        <Text strong style={{ color: "#e2e8f0", fontSize: 15, letterSpacing: "-0.3px" }}>
                            Worker Portal
                        </Text>
                    )}
                </div>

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
                                onClick={() => router.visit("/worker/notifications")}
                                style={{ color: "#666" }}
                            />
                        </Badge>
                        <Dropdown menu={{ items: userMenuItems }} trigger={["click"]} placement="bottomRight">
                            <Space style={{ cursor: "pointer", padding: "4px 8px", borderRadius: 6 }}>
                                <Avatar size={28} style={{ background: "#0f172a", fontSize: 12 }}>
                                    {auth?.user?.name?.[0]?.toUpperCase() || "W"}
                                </Avatar>
                                {!collapsed && (
                                    <>
                                        <Text style={{ fontSize: 13, fontWeight: 500 }}>
                                            {auth?.user?.name || "Worker"}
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
