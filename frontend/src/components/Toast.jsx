import { useEffect, useState } from "react";
import "./Toast.css";

function Toast({ message, type = "success" }) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (!message) {
            setVisible(false);
            return;
        }

        setVisible(true);

        const timer = setTimeout(() => {
            setVisible(false);
        }, 3000);

        return () => clearTimeout(timer);
    }, [message]);

    if (!message || !visible) {
        return null;
    }

    return (
        <div className={`toast toast-${type}`}>
            {type === "success" && "✓ "}
            {type === "error" && "✕ "}
            {type === "warning" && "⚠ "}
            {message}
        </div>
    );
}

export default Toast;