import { Input } from "antd";

const { TextArea } = Input;

export default function FormTextarea({
    name,
    label,
    placeholder,
    required = false,
    disabled = false,
    rows = 4,
    maxLength,
    showCount = false,
    onChange,
    value,
    errors = {},
    ...rest
}) {
    const error = errors[name];

    return (
        <TextArea
            {...rest}
            name={name}
            value={value}
            placeholder={placeholder}
            disabled={disabled}
            rows={rows}
            maxLength={maxLength}
            showCount={showCount}
            onChange={onChange}
            status={error ? "error" : ""}
        />
    );
}