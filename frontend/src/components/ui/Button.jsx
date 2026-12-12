
function Button({ children, type = "button", variant = "primary", onClick }) {
  return (
    <button
      type={type}
      className={variant === "register" ? "register-button" : "primary-button"}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export default Button;
