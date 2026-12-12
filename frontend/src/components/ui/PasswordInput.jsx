import { useState } from "react";
import Input from "./Input";

export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="password-wrap">
      <Input {...props} type={visible ? "text" : "password"} />
      <button
        className="password-toggle"
        type="button"
        onClick={() => setVisible(!visible)}
      >
        {visible ? "Hide" : "Show"}
      </button>
    </div>
  );
}
