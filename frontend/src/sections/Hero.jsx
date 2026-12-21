import Container from "../components/layout/Container.jsx";
import Button from "../components/ui/Button.jsx";
import SmartImage from "../components/ui/SmartImage.jsx";

export default function Hero({ title, text, primary, secondary, image, alt }) {
  return (
    <section className="border-b border-line">
      <Container className="grid items-center gap-10 py-10 md:grid-cols-12 md:gap-8 md:py-16 lg:py-20">
        <div className="md:col-span-6 md:pr-4">
          <h1 className="font-display text-[3.75rem] font-light leading-[0.92] sm:text-8xl lg:text-[7.5rem]">{title}</h1>
          <p className="mt-8 max-w-md leading-relaxed text-stone">{text}</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button href={primary.href}>{primary.label}</Button>
            <Button href={secondary.href} variant="outline">{secondary.label}</Button>
          </div>
        </div>
        <div className="md:col-span-6">
          <SmartImage src={image} alt={alt} loading="eager" fetchPriority="high" className="aspect-[4/5] w-full" />
        </div>
      </Container>
    </section>
  );
}
