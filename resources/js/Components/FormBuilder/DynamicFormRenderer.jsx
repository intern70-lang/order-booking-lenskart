import React from 'react';
import { Form, Input, InputNumber, Select, Radio, Checkbox, Switch, DatePicker, Upload, Button, ColorPicker, Space } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { TextArea } = Input;

export default function DynamicFormRenderer({ schema = [], form, onFinish }) {
    
    const renderField = (field) => {
        const { type, placeholder, config } = field;
        
        switch (type) {
            case 'textarea':
                return <TextArea placeholder={placeholder} rows={4} disabled={field.readonly} />;
            case 'number':
            case 'decimal':
                return (
                    <InputNumber 
                        placeholder={placeholder} 
                        style={{ width: '100%' }} 
                        disabled={field.readonly}
                        step={type === 'decimal' ? '0.01' : '1'}
                    />
                );
            case 'date':
                return <DatePicker placeholder={placeholder} style={{ width: '100%' }} disabled={field.readonly} />;
            case 'datetime':
                return <DatePicker showTime placeholder={placeholder} style={{ width: '100%' }} disabled={field.readonly} />;
            case 'dropdown':
                return (
                    <Select placeholder={placeholder} disabled={field.readonly}>
                        {config?.options?.map((opt, i) => (
                            <Select.Option key={i} value={opt.value || opt}>{opt.label || opt}</Select.Option>
                        ))}
                    </Select>
                );
            case 'multi_select':
            case 'tags':
                return (
                    <Select mode="tags" placeholder={placeholder} disabled={field.readonly}>
                        {config?.options?.map((opt, i) => (
                            <Select.Option key={i} value={opt.value || opt}>{opt.label || opt}</Select.Option>
                        ))}
                    </Select>
                );
            case 'radio_group':
                return (
                    <Radio.Group disabled={field.readonly}>
                        <Space direction="vertical">
                            {config?.options?.map((opt, i) => (
                                <Radio key={i} value={opt.value || opt}>{opt.label || opt}</Radio>
                            ))}
                        </Space>
                    </Radio.Group>
                );
            case 'checkbox_group':
                return (
                    <Checkbox.Group disabled={field.readonly}>
                        <Space direction="vertical">
                            {config?.options?.map((opt, i) => (
                                <Checkbox key={i} value={opt.value || opt}>{opt.label || opt}</Checkbox>
                            ))}
                        </Space>
                    </Checkbox.Group>
                );
            case 'switch':
                return <Switch disabled={field.readonly} />;
            case 'color_picker':
                return <ColorPicker disabled={field.readonly} />;
            case 'image_upload':
            case 'file_upload':
                return (
                    <Upload beforeUpload={() => false} maxCount={1} disabled={field.readonly}>
                        <Button icon={<UploadOutlined />}>Select {type === 'image_upload' ? 'Image' : 'File'}</Button>
                    </Upload>
                );
            case 'email':
                return <Input type="email" placeholder={placeholder} disabled={field.readonly} />;
            case 'phone':
                // Stripping invalid chars per requirements
                return (
                    <Input 
                        placeholder={placeholder} 
                        disabled={field.readonly}
                        onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9\+\-\s\(\)]/g, ''); }}
                    />
                );
            case 'url':
                return <Input type="url" placeholder={placeholder} disabled={field.readonly} />;
            case 'text':
            default:
                return (
                    <Input 
                        placeholder={placeholder} 
                        disabled={field.readonly}
                        onInput={(e) => {
                            // Example of live regex replace as mentioned in prompt
                            if (config?.regex_replace) {
                                e.target.value = e.target.value.replace(new RegExp(config.regex_replace, 'g'), '');
                            }
                        }}
                    />
                );
        }
    };

    return (
        <Form form={form} layout="vertical" onFinish={onFinish}>
            {schema.map((field) => {
                if (!field.visible && field.visible !== undefined) return null;
                
                const rules = [];
                if (field.required) {
                    rules.push({ required: true, message: `${field.label} is required` });
                }
                if (field.type === 'email') {
                    rules.push({ type: 'email', message: 'Invalid email format' });
                }
                if (field.type === 'url') {
                    rules.push({ type: 'url', message: 'Invalid URL format' });
                }
                if (field.regex_pattern) {
                    rules.push({ pattern: new RegExp(field.regex_pattern), message: 'Invalid format' });
                }
                
                return (
                    <Form.Item
                        key={field.id || field.key}
                        name={field.key}
                        label={field.label}
                        help={field.help_text}
                        rules={rules}
                        valuePropName={field.type === 'switch' ? 'checked' : 'value'}
                    >
                        {renderField(field)}
                    </Form.Item>
                );
            })}
        </Form>
    );
}
