import { Input } from "antd";

export default function FormInput({
    name,
    label,
    placeholder,
    required = false,
    disabled = false,
    maxLength,
    onChange,
    value,
    errors = {},
    ...rest
}) {
    const error = errors[name];

    return (
        <Input
            {...rest}
            name={name}
            value={value}
            placeholder={placeholder}
            disabled={disabled}
            maxLength={maxLength}
            onChange={onChange}
            status={error ? "error" : ""}
        />
    );
}