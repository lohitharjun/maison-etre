export default function Container({ as: Tag = "div", className = "", children, ...props }) {
  return (
    <Tag className={`mx-auto w-full max-w-[1400px] px-5 md:px-10 ${className}`} {...props}>
      {children}
    </Tag>
  );
}
