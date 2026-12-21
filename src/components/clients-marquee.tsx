import { Eyebrow, ScriptWord } from "@/components/page-primitives";
import { brandsWeWorkWith } from "@/lib/site-data";

function Logo({ name, logo }: { name: string; logo: string }) {
  return <figure className="client-tile"><span className="client-logo"><img src={logo} alt={name} loading="lazy" /></span><figcaption>{name}</figcaption></figure>;
}

export function ClientsMarquee() {
  if (!brandsWeWorkWith.length) return null;
  return <section className="section clients-section" aria-label="Brands we work with">
    <div className="site-container section-heading"><Eyebrow>Brands we work with</Eyebrow><h2>Trusted by <ScriptWord>our partners.</ScriptWord></h2></div>
    <div className="clients-marquee">
      <div className="clients-track">
        {brandsWeWorkWith.map(b => <Logo key={b.name} {...b} />)}
        <div className="clients-copy" aria-hidden="true">{brandsWeWorkWith.map(b => <Logo key={b.name + "-copy"} {...b} />)}</div>
      </div>
    </div>
  </section>;
}
