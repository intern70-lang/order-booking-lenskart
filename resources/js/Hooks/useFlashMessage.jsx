import { useEffect } from "react";
import { usePage } from "@inertiajs/react";
import { message } from "antd";

export default function useFlashMessage() {
    const { props } = usePage();

    useEffect(() => {
        const flash = props.flash || {};

        if (flash.success) {
            message.success(flash.success);
        }

        if (flash.error) {
            message.error(flash.error);
        }
    }, [props.flash]);
}