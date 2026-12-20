import SmartLink from "../ui/SmartLink.jsx";
import SmartImage from "../ui/SmartImage.jsx";

export default function CollectionCard({ collection }) {
  return (
    <SmartLink
      href={collection.href}
      className={`group relative block aspect-[4/5] overflow-hidden bg-sand md:aspect-auto ${collection.className}`}
    >
      <SmartImage
        src={collection.image}
        alt={collection.alt}
        className="absolute inset-0 h-full w-full transition-transform duration-[900ms] ease-out group-hover:scale-105"
      />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent p-6 pt-24 text-ivory md:p-8">
        <h3 className="font-display text-4xl font-light md:text-5xl">{collection.name}</h3>
        <span className="mt-2 inline-block text-sm underline decoration-ivory/40 underline-offset-8 transition-colors group-hover:decoration-ivory">
          Shop {collection.name.toLowerCase()}
        </span>
      </div>
    </SmartLink>
  );
}
