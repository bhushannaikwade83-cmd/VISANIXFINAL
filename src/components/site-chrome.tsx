import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import logoColor from "@/assets/visanix-logo-mark.png";
import logoFull from "@/assets/visanix-logo-full.png";
import logoTrouvaille from "@/assets/trouvaille-logo.png";
import { Facebook, Instagram, Linkedin } from "lucide-react";
import logoWhite from "@/assets/visanix-logo-mark-white.png";

const API_BASE = "https://api1.digitrixmedia.com/visanix";

function Wordmark({ venture = false }: { venture?: boolean }) {
  return <span className={`brand-plate${venture ? " has-venture" : ""}`}>
    <span className="brand-imgs">
      <img src={logoWhite} alt="VisaNix" className="brand-logo" />
      <img src={logoColor} alt="" aria-hidden="true" className="brand-logo is-color" />
    </span>
    {venture && <span className="brand-venture">A venture of <b>Trouvaille</b></span>}
  </span>;
}

function SideNav({ onNavigate }: { onNavigate: () => void }) {
  const items = [["/home", "Home"], ["/visanix", "Visanix"], ["/trouvaille", "Trouvaille"], ["/partners", "Corporate and Travel Partners"], ["/destinations", "Destinations"], ["/about", "About us"], ["/news", "News"], ["/faq", "FAQ\u2019s"], ["/featured-projects", "Projects"]] as const;
  return <nav className="side-nav-list" aria-label="Main navigation">
    <p className="side-nav-title">Menu</p>
    {items.map(([to, label]) => <Link key={to} to={to} className="side-link" onClick={onNavigate}>{label}</Link>)}
    <Link to="/contact" className="side-link" onClick={onNavigate}>Contact us</Link>
  </nav>;
}

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: state => state.location.pathname });
  const journey = pathname === "/";
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const close = () => setOpen(false);

  return <>
    <Link to="/" aria-label="VisaNix home" className={`float-logo${journey ? " is-left" : ""}`}><Wordmark venture /></Link>
    <button type="button" className={`float-menu-btn${open ? " is-hidden" : ""}`} aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}><span /><span /></button>
    {open && <button type="button" className="side-backdrop" aria-label="Close menu" onClick={close} />}
    <aside className={`side-nav${open ? " is-open" : ""}`} aria-hidden={!open}>
      <SideNav onNavigate={close} />
      <button type="button" className="float-menu-btn side-close" aria-label="Close menu" onClick={close}><span /><span /></button>
    </aside>
  </>;
}

export function Footer() {
  const [contactInfo, setContactInfo] = useState<any>(null);
  const [socialMedia, setSocialMedia] = useState<any[]>([]);

  useEffect(() => {
    const loadContactData = async () => {
      try {
        const [contactRes, socialRes] = await Promise.all([
          fetch("https://api1.digitrixmedia.com/visanix/api/contact-api.php?action=contact"),
          fetch("https://api1.digitrixmedia.com/visanix/api/contact-api.php?action=social")
        ]);

        const contactData = await contactRes.json();
        const socialData = await socialRes.json();

        if (contactData.success && contactData.data) {
          setContactInfo(contactData.data);
        }
        if (socialData.success && socialData.data) {
          setSocialMedia(socialData.data);
        }
      } catch (err) {
        console.error("Error loading footer contact data:", err);
      }
    };

    loadContactData();
  }, []);

  const getPhoneLink = (platform: string, url: string) => {
    if (platform.toLowerCase() === 'instagram') return <a key={platform} href={url} target="_blank" rel="noopener noreferrer" aria-label="Trouvaille on Instagram"><Instagram /></a>;
    if (platform.toLowerCase() === 'linkedin') return <a key={platform} href={url} target="_blank" rel="noopener noreferrer" aria-label="Trouvaille on LinkedIn"><Linkedin /></a>;
    if (platform.toLowerCase() === 'facebook') return <a key={platform} href={url} target="_blank" rel="noopener noreferrer" aria-label="Trouvaille on Facebook"><Facebook /></a>;
    return null;
  };

  const phone = contactInfo?.phone || "+91 97736 09077";
  const email = contactInfo?.email || "info@visanix.in";
  const altEmail = contactInfo?.alt_email || "operations@trouvailleservices.com";
  const website = contactInfo?.website || "https://www.visanix.in";
  const address = contactInfo?.address || "Office no 35, Cine Prime Mall, Kanakiya Road, Beverly Park, Mira Road East, Thane";

  return <footer className="footer"><div className="site-container footer-grid">
    <div><span className="footer-logo-plate"><img src={logoFull} alt="VisaNix, Visa made effortless, a venture of Trouvaille" className="footer-logo-img" /></span><p>Professional visa facilitation and travel documentation support.</p><p className="footer-mantra">Plan. Prepare. Travel.</p></div>
    <div><h3>Quick links</h3><Link to="/home">Home</Link><Link to="/visanix">Visanix</Link><Link to="/trouvaille">Trouvaille</Link><Link to="/partners">Corporate and Travel Partners</Link><Link to="/destinations">Destinations</Link><Link to="/about">About us</Link><Link to="/news">News</Link><Link to="/faq">FAQ&rsquo;s</Link><Link to="/featured-projects">Projects</Link><Link to="/contact">Contact us</Link></div>
    <div><h3>Services</h3><Link to="/visanix" hash="visa-facilitation">Visa Facilitation</Link><Link to="/visanix" hash="meet-and-assist">Meet and Assist</Link><Link to="/trouvaille" hash="mice">MICE</Link><Link to="/visanix" hash="apostille-attestation">Apostille &amp; Attestation</Link><Link to="/visanix" hash="travel-insurance">Travel Insurance</Link><Link to="/trouvaille" hash="flights-and-stay">Flights and Stay</Link><Link to="/trouvaille" hash="holiday-packages">Holiday Packages</Link><Link to="/visanix" hash="passport-services">Passport Services</Link></div>
    <div className="footer-right"><h3>Our travel partner</h3><Link to="/trouvaille" className="footer-trouvaille-link" aria-label="Trouvaille"><img src={logoTrouvaille} alt="Trouvaille" className="footer-trouvaille-img" /></Link><p>Holidays · Flights · Hotels · Insurance · Passport · MICE</p><h3 className="footer-sub">Contact</h3><a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a><a href={`mailto:${email}`}>{email}</a><a href={`mailto:${altEmail}`}>{altEmail}</a><a href={website} target="_blank" rel="noopener noreferrer">{website.replace(/^https?:\/\//, "")}</a><div className="footer-social">{socialMedia.length > 0 ? socialMedia.map((s) => getPhoneLink(s.platform, s.url)) : (<><a href="https://www.instagram.com/trouvailleservices/" target="_blank" rel="noopener noreferrer" aria-label="Trouvaille on Instagram"><Instagram /></a><a href="https://www.linkedin.com/in/trouvaille-visa-services-b500b437a/" target="_blank" rel="noopener noreferrer" aria-label="Trouvaille on LinkedIn"><Linkedin /></a><a href="https://www.facebook.com/profile.php?id=61597740876054" target="_blank" rel="noopener noreferrer" aria-label="Trouvaille on Facebook"><Facebook /></a></>)}</div><address>{address}</address></div>
  </div><div className="site-container legal-copy"><p><strong>Website disclaimer:</strong> VisaNix provides visa facilitation, documentation support and application guidance services. VisaNix is not an Embassy, consulate, immigration authority or government agency. Visa decisions are made solely by the relevant embassy, consulate or immigration authority. Visa requirements, processing times, fees, appointment availability and procedures may change without prior notice. Applicants are responsible for providing complete, accurate and truthful information and documentation. VisaNix does not guarantee visa approval, visa issuance, appointment availability or processing timelines. Any guidance provided by VisaNix is based on the information and documentation available at the time of service and does not guarantee a particular visa outcome.</p></div><div className="site-container footer-base"><span>© 2026 VisaNix</span><span>www.visanix.in · {phone} · {email}</span></div></footer>;
}
