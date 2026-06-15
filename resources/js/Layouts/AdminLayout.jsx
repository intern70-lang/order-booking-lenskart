import { useState } from "react";
import { Link, usePage, router } from "@inertiajs/react";
import {
    Layout,
    Menu,
    Avatar,
    Dropdown,
    Badge,
    Typography,
    Space,
    Button,
    Breadcrumb,
} from "antd";
import {
    DashboardOutlined,
    AppstoreOutlined,
    ToolOutlined,
    TeamOutlined,
    UserOutlined,
    ShoppingCartOutlined,
    WalletOutlined,
    BarChartOutlined,
    SettingOutlined,
    BellOutlined,
    FileTextOutlined,
    AuditOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    LogoutOutlined,
    ProfileOutlined,
    DownOutlined,
    FireOutlined,
    CreditCardOutlined,
} from "@ant-design/icons";

const { Sider, Header, Content } = Layout;
const { Text } = Typography;

const NAV_ITEMS = [
    {
        key: "/admin/dashboard",
        icon: <DashboardOutlined />,
        label: "Dashboard",
    },
    { key: "/admin/clients", icon: <CreditCardOutlined />, label: "Clients" },
    {
        key: "/admin/categories",
        icon: <AppstoreOutlined />,
        label: "Categories",
    },
    { key: "/admin/services", icon: <ToolOutlined />, label: "Services" },
    { key: "/admin/skills", icon: <FireOutlined />, label: "Skills" },
    { key: "/admin/workers", icon: <TeamOutlined />, label: "Workers" },
    // { key: "/admin/users", icon: <UserOutlined />, label: "Users" },
    { key: "/admin/orders", icon: <ShoppingCartOutlined />, label: "Orders" },
    {
        key: "/admin/transactions",
        icon: <WalletOutlined />,
        label: "Transactions",
    },
    {
        key: "/admin/credit-packages",
        icon: <CreditCardOutlined />,
        label: "Credit Packages",
    },
    { key: "/admin/reports", icon: <BarChartOutlined />, label: "Reports" },
    {
        key: "/admin/notifications",
        icon: <BellOutlined />,
        label: "Notifications",
    },
    { key: "/admin/audit-logs", icon: <AuditOutlined />, label: "Audit Logs" },
    { key: "/admin/settings", icon: <SettingOutlined />, label: "Settings" },
];

export default function AdminLayout({ children, title, breadcrumbs = [] }) {
    const [collapsed, setCollapsed] = useState(false);
    const { url, props } = usePage();
    const auth = props.auth || {};
    const unreadCount = props.unread_notifications ?? 0;

    const selectedKey =
        NAV_ITEMS.find((item) => url.startsWith(item.key))?.key ||
        "/admin/dashboard";

    const userMenuItems = [
        {
            key: "profile",
            icon: <ProfileOutlined />,
            label: <Link href="/admin/profile">Profile</Link>,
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
        <Layout style={{ minHeight: "100vh", background: "#f5f5f5" }}>
            <Sider
                collapsible
                collapsed={collapsed}
                onCollapse={setCollapsed}
                trigger={null}
                width={240}
                style={{
                    background: "#0a0a0a",
                    borderRight: "1px solid #1a1a1a",
                    position: "fixed",
                    height: "100vh",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    zIndex: 100,
                    overflow: "auto",
                }}
            >
                {/* Logo */}
                <div
                    style={{
                        height: 56,
                        display: "flex",
                        alignItems: "center",
                        padding: collapsed ? "0 20px" : "0 24px",
                        borderBottom: "1px solid #1a1a1a",
                        gap: 10,
                    }}
                >
                    <div
                        style={{
                            width: 28,
                            height: 28,
                            background: "#fff",
                            borderRadius: 6,
                            flexShrink: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <span
                            style={{
                                fontSize: 14,
                                fontWeight: 700,
                                color: "#0a0a0a",
                            }}
                        >
                            S
                        </span>
                    </div>
                    {!collapsed && (
                        <Text
                            strong
                            style={{
                                color: "#fff",
                                fontSize: 15,
                                letterSpacing: "-0.3px",
                            }}
                        >
                            ServiceHub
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
                    className="text-gray-300 hover:text-white focus:text-white"
                    theme="dark"
                />
            </Sider>

            <Layout
                style={{
                    marginLeft: collapsed ? 80 : 240,
                    transition: "margin-left 0.2s",
                }}
            >
                {/* Header */}
                <Header
                    style={{
                        position: "sticky",
                        top: 0,
                        zIndex: 99,
                        background: "#fff",
                        borderBottom: "1px solid #f0f0f0",
                        padding: "0 24px",
                        height: 56,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                    }}
                >
                    <Space>
                        <Button
                            type="text"
                            icon={
                                collapsed ? (
                                    <MenuUnfoldOutlined />
                                ) : (
                                    <MenuFoldOutlined />
                                )
                            }
                            onClick={() => setCollapsed(!collapsed)}
                            style={{ color: "#666" }}
                        />
                        {breadcrumbs.length > 0 && (
                            <Breadcrumb
                                items={breadcrumbs.map((b) => ({
                                    title: b.href ? (
                                        <Link href={b.href}>{b.label}</Link>
                                    ) : (
                                        b.label
                                    ),
                                }))}
                                style={{ fontSize: 13 }}
                            />
                        )}
                    </Space>

                    <Space size={4}>
                        <Badge count={unreadCount} size="small">
                            <Button
                                color="default"
                                variant="filled"
                                icon={<BellOutlined />}
                                onClick={() => router.visit('/admin/notifications')}
                                style={{ color: "#666" }}
                            />
                        </Badge>
                        <Dropdown
                            menu={{ items: userMenuItems }}
                            trigger={["click"]}
                            placement="bottomRight"
                        >
                            <Space
                                style={{
                                    cursor: "pointer",
                                    padding: "4px 8px",
                                    borderRadius: 6,
                                }}
                                className="hover:bg-gray-50"
                            >
                                <Avatar
                                    size={28}
                                    style={{
                                        background: "#0a0a0a",
                                        fontSize: 12,
                                    }}
                                >
                                    {auth?.user?.name?.[0]?.toUpperCase() ||
                                        "A"}
                                </Avatar>
                                {!collapsed && (
                                    <>
                                        <Text
                                            style={{
                                                fontSize: 13,
                                                fontWeight: 500,
                                            }}
                                        >
                                            {auth?.user?.name || "Admin"}
                                        </Text>
                                        <DownOutlined
                                            style={{
                                                fontSize: 10,
                                                color: "#999",
                                            }}
                                        />
                                    </>
                                )}
                            </Space>
                        </Dropdown>
                    </Space>
                </Header>

                {/* Content */}
                <Content
                    style={{ padding: 24, minHeight: "calc(100vh - 56px)" }}
                >
                    {title && (
                        <div style={{ marginBottom: 24 }}>
                            <Text
                                style={{
                                    fontSize: 20,
                                    fontWeight: 600,
                                    color: "#0a0a0a",
                                    letterSpacing: "-0.4px",
                                }}
                            >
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
