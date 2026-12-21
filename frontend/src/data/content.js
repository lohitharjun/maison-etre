// All copy, links and image paths live here so components stay reusable.
// Images are expected in /public/images (see README).

export const currency = "$";

export const navLinks = [
  { label: "Women", href: "/shop?category=women" },
  { label: "Men", href: "/shop?category=men" },
  { label: "Footwear", href: "/shop?category=footwear" },
  { label: "Accessories", href: "/shop?category=accessories" },
  { label: "Journal", href: "#journal" },
];

export const collections = [
  { name: "Women", href: "/shop?category=women", image: "/images/collection-women.jpg", alt: "Woman in a long camel coat", className: "md:col-span-2 md:row-span-2" },
  { name: "Men", href: "/shop?category=men", image: "/images/collection-men.jpg", alt: "Man in a black overshirt", className: "md:col-span-2" },
  { name: "Footwear", href: "/shop?category=footwear", image: "/images/collection-footwear.jpg", alt: "Leather loafers on stone", className: "" },
  { name: "Accessories", href: "/shop?category=accessories", image: "/images/collection-accessories.jpg", alt: "Leather bag and belt", className: "" },
];

export const promo = {
  title: "The season's last edit",
  text: "Up to 30% off knitwear and outerwear while sizes last.",
  cta: "Shop the edit",
  href: "#sale",
  image: "/images/promo.jpg",
  alt: "Folded knitwear in sand and black",
};

export const footerColumns = [
  { title: "Shop", links: ["Women", "Men", "Footwear", "Accessories", "New arrivals"] },
  { title: "Help", links: ["Shipping", "Returns", "Size guide", "Contact", "FAQ"] },
  { title: "Maison Étre", links: ["Our story", "Journal", "Care guide", "Careers"] },
];
