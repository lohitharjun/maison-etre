import Button from "../components/ui/Button.jsx";
import SmartImage from "../components/ui/SmartImage.jsx";

export default function PromoBanner({ title, text, cta, href, image, alt, reverse = false }) {
  return (
    <section id="sale" className="bg-sand">
      <div className="mx-auto grid max-w-[1600px] items-stretch md:grid-cols-2">
        <SmartImage
          src={image}
          alt={alt}
          className={`aspect-[4/3] w-full md:aspect-auto md:h-full md:min-h-[520px] ${reverse ? "md:order-2" : ""}`}
        />
        <div className="flex flex-col items-start justify-center px-5 py-14 md:px-16 lg:px-24">
          <h2 className="font-display text-5xl font-light leading-[1.02] md:text-6xl">{title}</h2>
          <p className="mt-6 max-w-sm leading-relaxed text-stone">{text}</p>
          <Button href={href} className="mt-10">{cta}</Button>
        </div>
      </div>
    </section>
  );
}
