import React, { useState } from 'react';
import { usePage, router } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import DynamicFormBuilder from '../../Components/FormBuilder/DynamicFormBuilder';
import { Typography, Tabs } from 'antd';
import DynamicFormRenderer from '../../Components/FormBuilder/DynamicFormRenderer';

const { Title, Text } = Typography;

export default function CategorySchemaBuilder() {
    const { category, template, fields } = usePage().props;
    const [processing, setProcessing] = useState(false);
    const [activeTab, setActiveTab] = useState('builder');
    
    // We will hold local state for fields so the preview works instantly
    const [currentFields, setCurrentFields] = useState(fields || []);

    const handleSave = (payload) => {
        setProcessing(true);
        setCurrentFields(payload);
        
        router.post(window.route('admin.categories.schema.save', category.id), { fields: payload }, {
            preserveScroll: true,
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <AdminLayout 
            title={`Schema Builder - ${category.name}`}
            breadcrumbs={[
                { label: 'Categories', url: window.route('admin.categories.index') },
                { label: `${category.name} Schema` }
            ]}
        >
            <div style={{ marginBottom: 20 }}>
                <Title level={4}>Dynamic Form Builder</Title>
                <Text type="secondary">
                    Configure the exact fields that clients and workers will see when interacting with services under <strong>{category.name}</strong>.
                </Text>
            </div>

            <Tabs 
                activeKey={activeTab}
                onChange={setActiveTab}
                items={[
                    {
                        key: 'builder',
                        label: 'Schema Builder',
                        children: (
                            <DynamicFormBuilder 
                                initialFields={currentFields} 
                                onSave={handleSave} 
                                processing={processing}
                            />
                        )
                    },
                    {
                        key: 'preview',
                        label: 'Live Preview',
                        children: (
                            <div style={{ background: '#fff', padding: 24, borderRadius: 8, maxWidth: 600, border: '1px solid #f0f0f0' }}>
                                <DynamicFormRenderer 
                                    schema={currentFields} 
                                    onFinish={(values) => console.log("Preview Form Values:", values)} 
                                />
                            </div>
                        )
                    }
                ]}
            />
        </AdminLayout>
    );
}
