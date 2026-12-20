import SmartLink from "./SmartLink.jsx";

const variants = {
  solid: "bg-ink text-ivory hover:bg-taupe hover:text-ink",
  outline: "border border-ink text-ink hover:bg-ink hover:text-ivory",
  light: "bg-ivory text-ink hover:bg-sand",
};

export default function Button({ as: Tag = "a", variant = "solid", className = "", children, ...props }) {
  if (Tag === "a") Tag = SmartLink;
  return (
    <Tag
      className={`inline-flex items-center justify-center px-8 py-3.5 text-sm tracking-wide transition-colors duration-300 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
