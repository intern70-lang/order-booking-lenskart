import { useState } from "react";
import { Head, router } from "@inertiajs/react";
import ClientLayout from "@/Layouts/ClientLayout";
import {
    Row, Col, Card, Input, Select, Typography, Tag, Button, Empty, Space,
} from "antd";
import {
    SearchOutlined, ArrowRightOutlined, ClockCircleOutlined,
    SyncOutlined, CreditCardOutlined,
} from "@ant-design/icons";

const { Text } = Typography;

function ServiceCard({ service }) {
    return (
        <Card
            hoverable
            style={{ border: "1px solid #f0f0f0", borderRadius: 10, height: "100%" }}
            styles={{ body: { padding: "16px 20px" } }}
            onClick={() => router.visit(`/client/services/${service.id}`)}
        >
            {/* Image */}
            {service.service_image ? (
                <img
                    src={service.service_image}
                    alt={service.name}
                    style={{ width: "100%", height: 140, objectFit: "cover", borderRadius: 8, marginBottom: 12 }}
                />
            ) : (
                <div style={{
                    width: "100%", height: 140, borderRadius: 8, marginBottom: 12,
                    background: "linear-gradient(135deg, #1e1b4b 0%, #4c1d95 100%)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                    <CreditCardOutlined style={{ fontSize: 32, color: "#a5b4fc" }} />
                </div>
            )}

            {service.category && (
                <Tag color="purple" style={{ marginBottom: 8, fontSize: 11 }}>
                    {service.category.name}
                </Tag>
            )}

            <Text strong style={{ fontSize: 14, display: "block", marginBottom: 6 }}>
                {service.name}
            </Text>

            {service.description && (
                <Text style={{
                    fontSize: 12, color: "#888", display: "block", marginBottom: 12,
                    overflow: "hidden", textOverflow: "ellipsis", WebkitLineClamp: 2,
                    display: "-webkit-box", WebkitBoxOrient: "vertical",
                }}>
                    {service.description}
                </Text>
            )}

            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "center", marginTop: "auto" }}>
                <div>
                    <Text style={{ fontSize: 11, color: "#999" }}>From</Text>
                    <Text style={{ fontSize: 16, fontWeight: 700, color: "#6d28d9", marginLeft: 4 }}>
                        {(service.base_credit_cost ?? 0).toLocaleString()}
                    </Text>
                    <Text style={{ fontSize: 11, color: "#999", marginLeft: 4 }}>credits</Text>
                </div>

                <Space size={8}>
                    {service.delivery_days && (
                        <Tag icon={<ClockCircleOutlined />} style={{ fontSize: 11 }}>
                            {service.delivery_days}d
                        </Tag>
                    )}
                    {service.free_revisions > 0 && (
                        <Tag icon={<SyncOutlined />} style={{ fontSize: 11 }}>
                            {service.free_revisions} rev
                        </Tag>
                    )}
                </Space>
            </div>

            <Button
                type="primary"
                block
                size="small"
                style={{ marginTop: 12, background: "#1e1b4b", borderColor: "#1e1b4b" }}
                icon={<ArrowRightOutlined />}
            >
                View & Order
            </Button>
        </Card>
    );
}

export default function ServicesIndex({ services, categories }) {
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");

    const filtered = (services ?? []).filter((s) => {
        const matchesSearch =
            !search ||
            s.name.toLowerCase().includes(search.toLowerCase()) ||
            (s.description ?? "").toLowerCase().includes(search.toLowerCase());

        const matchesCategory =
            !categoryFilter || s.category?.id === parseInt(categoryFilter);

        return matchesSearch && matchesCategory;
    });

    const categoryOptions = [
        { value: "", label: "All Categories" },
        ...(categories ?? []).map((c) => ({ value: String(c.id), label: c.name })),
    ];

    return (
        <ClientLayout title="Browse Services" breadcrumbs={[{ label: "Browse Services" }]}>
            <Head title="Browse Services" />

            {/* Filters */}
            <Card
                style={{ border: "1px solid #f0f0f0", borderRadius: 10, marginBottom: 20 }}
                styles={{ body: { padding: "16px 20px" } }}
            >
                <Row gutter={12} align="middle">
                    <Col xs={24} sm={14}>
                        <Input
                            prefix={<SearchOutlined style={{ color: "#bbb" }} />}
                            placeholder="Search services…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            allowClear
                            style={{ borderRadius: 6 }}
                        />
                    </Col>
                    <Col xs={24} sm={10}>
                        <Select
                            value={categoryFilter || undefined}
                            placeholder="All Categories"
                            allowClear
                            onChange={(v) => setCategoryFilter(v ?? "")}
                            style={{ width: "100%" }}
                            options={categoryOptions}
                        />
                    </Col>
                </Row>
            </Card>

            {/* Results */}
            {filtered.length === 0 ? (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No services found" />
            ) : (
                <Row gutter={[16, 16]}>
                    {filtered.map((service) => (
                        <Col xs={24} sm={12} lg={8} xl={6} key={service.id}>
                            <ServiceCard service={service} />
                        </Col>
                    ))}
                </Row>
            )}
        </ClientLayout>
    );
}
