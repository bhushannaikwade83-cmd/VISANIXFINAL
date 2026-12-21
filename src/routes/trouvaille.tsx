import { whatsappUrl } from "@/lib/site-data";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CTA, Eyebrow, PageHero, ScriptWord, headMeta } from "@/components/page-primitives";
import travel from "@/assets/trouvaille-travel.jpg";
import corporate from "@/assets/corporate-travel.jpg";
import world from "@/assets/world-destinations.jpg";

export const Route = createFileRoute("/trouvaille")({ head: () => headMeta("Trouvaille", "Trouvaille, your complete travel partner: MICE, holiday packages, flights and stay."), component: Trouvaille });

const anchors = [["mice", "MICE"], ["holiday-packages", "Holiday Packages"], ["flights-and-stay", "Flights and Stay"]] as const;

function Trouvaille() {
  return <>
    <PageHero eyebrow="Your complete travel partner" title="Travel planned with" accent="purpose." copy="Trouvaille is the broader travel-services brand, helping individuals, families, businesses and groups plan and manage their travel requirements." image={travel} />
    <nav className="page-anchors" aria-label="Trouvaille services"><div className="site-container">{anchors.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</div></nav>

    <section className="section anchor-section" id="mice"><div className="site-container two-copy"><article><Eyebrow>MICE</Eyebrow><h2>Business events, end to <ScriptWord>end.</ScriptWord></h2><p>End-to-end MICE solutions for corporate meetings, incentive trips, conferences, exhibitions and business events</p><Button asChild variant="hero" size="lg"><a href={whatsappUrl} target="_blank" rel="noopener noreferrer">Get Assistance <ArrowRight /></a></Button></article><img className="section-photo" src={corporate} alt="" loading="lazy" width={800} height={600} /></div></section>

    <section className="section tint anchor-section" id="holiday-packages"><div className="site-container two-copy"><img className="section-photo" src={travel} alt="" loading="lazy" width={800} height={600} /><article><Eyebrow>Holiday Packages</Eyebrow><h2>Journeys worth <ScriptWord>remembering.</ScriptWord></h2><p>Curated holiday packages offering seamless travel experiences, personalised itineraries, and memorable journeys worldwide.</p><Button asChild variant="hero" size="lg"><a href={whatsappUrl} target="_blank" rel="noopener noreferrer">Get Assistance <ArrowRight /></a></Button></article></div></section>

    <section className="section anchor-section" id="flights-and-stay"><div className="site-container two-copy"><article><Eyebrow>Flights and Stay</Eyebrow><h2>Fly and stay, <ScriptWord>seamlessly.</ScriptWord></h2><p>End-to-end flight and accommodation arrangements tailored to your travel needs, ensuring comfort, convenience, and seamless travel planning.</p><Button asChild variant="hero" size="lg"><a href={whatsappUrl} target="_blank" rel="noopener noreferrer">Get Assistance <ArrowRight /></a></Button></article><img className="section-photo" src={world} alt="" loading="lazy" width={800} height={600} /></div></section>

    <section className="brand-bridge"><div className="site-container"><div><span>TROUVAILLE</span><small>Holidays · Flights · Hotels · Travel Insurance · Passport Services · MICE</small></div><div className="bridge-line"><p>One travel ecosystem. Two specialised brands.</p></div><div><span>VISANIX</span><small>Visas · Apostille · Attestation · Documentation · Compliance Support</small></div></div><p>Travel planning and visa processing are connected, but they require different areas of expertise. Trouvaille and VisaNix therefore operate as specialised brands with a clear division of services.</p><p>Trouvaille plans your travel. VisaNix simplifies your visa journey.</p></section>
    <CTA title="Plan. Prepare. Travel." copy="Bring your travel planning and visa documentation together through two specialist brands." />
  </>;
}
