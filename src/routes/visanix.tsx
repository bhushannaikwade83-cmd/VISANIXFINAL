import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookPlus, CalendarSync, FilePlus2, ShieldBan } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BulletList, CTA, Eyebrow, ScriptWord, headMeta } from "@/components/page-primitives";
import { disclaimer, visaTypes } from "@/lib/site-data";
import heroImage from "@/assets/visanix-hero.jpg";
import docsImage from "@/assets/visa-documents.jpg";

export const Route = createFileRoute("/visanix")({ head: () => headMeta("Visanix", "VisaNix: visa facilitation, Meet and Assist, Apostille and Attestation, travel insurance and passport services."), component: Visanix });

const anchors = [["visa-facilitation", "Visa Facilitation"], ["meet-and-assist", "Meet and Assist"], ["apostille-attestation", "Apostille & Attestation"], ["travel-insurance", "Travel Insurance"], ["passport-services", "Passport Services"]] as const;
const support = ["Visa category and requirement guidance", "Personalised document checklist", "Application form assistance", "Supporting document review", "Travel and accommodation documentation guidance", "Financial and employment or business documentation guidance", "Invitation and sponsorship documentation guidance", "Appointment and biometric guidance, where applicable", "Application tracking and status communication", "Visa reapplication documentation support"];
const passportItems = [{ Icon: FilePlus2, t: "New Passport" }, { Icon: CalendarSync, t: "Passport Renewal" }, { Icon: BookPlus, t: "Additional Booklet" }, { Icon: ShieldBan, t: "Lost/Stolen Passport" }];

function Visanix() {
  return <>
    <section className="home-hero visa-hero"><img src={heroImage} alt="Traveller beginning an international journey at the airport" width={1920} height={1200} /><div className="hero-shade" /><div className="site-container hero-content reveal"><h1>Your visa journey, <ScriptWord>simplified.</ScriptWord></h1><p>Professional visa facilitation and documentation support for destinations worldwide.</p><div className="button-row"><Button asChild variant="hero" size="lg"><Link to="/contact">Start your visa journey <ArrowRight /></Link></Button><Button asChild variant="ivoryWhite" size="lg"><a href="#visa-facilitation">Explore visa services</a></Button></div></div></section>
    <nav className="page-anchors" aria-label="Visanix services"><div className="site-container">{anchors.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</div></nav>

    <section className="section anchor-section" id="visa-facilitation"><div className="site-container"><div className="section-heading"><Eyebrow>Visa Facilitation</Eyebrow><h2>Guidance for the journey <ScriptWord>ahead.</ScriptWord></h2><p>Professional assistance throughout the visa application process, from understanding requirements to submission and tracking for Corporates, Travel Partners &amp; Travellers.</p></div><div className="feature-grid">{visaTypes.map(x => <article key={x.title}><x.icon /><h3>{x.title}</h3><p>{x.copy}</p></article>)}</div></div></section>
    <section className="dark-panel"><div className="site-container two-copy"><article><Eyebrow>Our visa support can include</Eyebrow><h2>Every detail, <ScriptWord>organised.</ScriptWord></h2><p>Support is tailored to the applicable visa category, destination and individual circumstances.</p></article><BulletList items={support} /></div></section>

    <section className="section tint anchor-section" id="meet-and-assist"><div className="site-container two-copy"><article><Eyebrow>Meet and Assist</Eyebrow><h2>Assistance when you need it, <ScriptWord>in person.</ScriptWord></h2><p>Dedicated assistance at visa application centres for appointment guidance, document submission and biometric formalities, ensuring a seamless application experience.</p><Button asChild variant="hero" size="lg"><Link to="/contact">Get Assistance <ArrowRight /></Link></Button></article><img className="section-photo" src={docsImage} alt="" loading="lazy" width={800} height={600} /></div></section>

    <section className="section anchor-section" id="apostille-attestation"><div className="site-container two-copy"><article><Eyebrow>Apostille &amp; Attestation</Eyebrow><h2>Documents prepared for use <ScriptWord>internationally.</ScriptWord></h2><p>Comprehensive assistance with Apostille, document attestation, and legalisation procedures, ensuring documents meet the necessary authentication requirements for international use.</p><Eyebrow>Our support includes</Eyebrow><BulletList items={["Educational document Apostille", "Personal document Apostille", "Commercial document Apostille", "Document Attestation", "Embassy-related legalisation", "Document verification guidance", "Submission and collection coordination, where applicable"]} /></article><article><Eyebrow>Common document categories</Eyebrow><BulletList items={["Educational certificates and documents", "Birth, marriage and other civil documents", "Personal documents", "Commercial and business documents", "Power of Attorney and other applicable documents"]} /><div className="inline-note"><strong>Please note</strong><p>Requirements vary depending on the document type, destination country and intended use. Our team will guide you regarding the applicable process and documentation.</p></div></article></div></section>

    <section className="section tint anchor-section" id="travel-insurance"><div className="site-container center-copy"><Eyebrow>Travel Insurance</Eyebrow><h2>Don&rsquo;t just plan your journey. <ScriptWord>Protect it.</ScriptWord></h2><p className="large-copy">Get Insured Today!</p><p>Travel with Confidence. Stay Protected Every Step of the Way. Secure your journey with comprehensive travel insurance. Get the right coverage before you fly and enjoy peace of mind wherever your travels take you.</p><Button asChild variant="hero" size="lg"><Link to="/contact">Get Your Travel Insurance Quote <ArrowRight /></Link></Button></div></section>

    <section className="section anchor-section" id="passport-services"><div className="site-container"><div className="section-heading"><Eyebrow>Passport Services</Eyebrow><h2>Passport support, <ScriptWord>simplified.</ScriptWord></h2><p>Assistance with applicable passport-related services.</p></div><p className="large-copy did-you-know"><strong>Did you know?</strong> The Indian passport provides visa-free access to 60 destinations, however, Indian citizens require a pre-approved visa to enter 169 destinations.</p><div className="passport-grid">{passportItems.map(({ Icon, t }) => <article key={t}><Icon /><h3>{t}</h3></article>)}</div></div></section>

    <CTA />
    <section className="notice"><div className="site-container"><strong>Important</strong><p>{disclaimer}</p></div></section>
  </>;
}
