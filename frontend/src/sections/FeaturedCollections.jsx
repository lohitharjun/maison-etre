import Container from "../components/layout/Container.jsx";
import SectionHeading from "../components/ui/SectionHeading.jsx";
import CollectionCard from "../components/product/CollectionCard.jsx";

export default function FeaturedCollections({ collections }) {
  return (
    <Container as="section" className="py-16 md:py-24">
      <SectionHeading title="Shop by collection" />
      <div className="grid gap-4 md:h-[820px] md:grid-cols-4 md:grid-rows-2 md:gap-6">
        {collections.map((c) => <CollectionCard key={c.name} collection={c} />)}
      </div>
    </Container>
  );
}
