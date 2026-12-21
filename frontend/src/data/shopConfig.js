// Filter, sort and pagination settings for the shop page.

export const categories = [
  { id: "women", label: "Women" },
  { id: "men", label: "Men" },
  { id: "footwear", label: "Footwear" },
  { id: "accessories", label: "Accessories" },
];

export const priceRanges = [
  { id: "any", label: "Any price", min: 0, max: Infinity },
  { id: "under-100", label: "Under $100", min: 0, max: 99.99 },
  { id: "100-200", label: "$100 to $200", min: 100, max: 200 },
  { id: "200-300", label: "$200 to $300", min: 200.01, max: 300 },
  { id: "over-300", label: "Over $300", min: 300.01, max: Infinity },
];

export const sortOptions = [
  { id: "featured", label: "Featured" },
  { id: "newest", label: "Newest" },
  { id: "popular", label: "Best selling" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
];

// Display order for the size filter. Anything not listed goes last.
export const sizeOrder = ["XS", "S", "M", "L", "XL", "39", "40", "41", "42", "43", "44", "One size"];

export const PAGE_SIZE = 12;
