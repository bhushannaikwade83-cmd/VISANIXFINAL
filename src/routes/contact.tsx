import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { CheckCircle2, Clock, Facebook, Globe, Instagram, Linkedin, Mail, MapPin, Phone, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Eyebrow, PageHero, headMeta } from "@/components/page-primitives";
import hero from "@/assets/visanix-hero.jpg";

const WEB3FORMS_KEY = "aa07d903-958b-4b24-9b68-0b34a6d5f830";
const API_BASE = "https://api1.digitrixmedia.com/visanix";

export const Route = createFileRoute("/contact")({
  head: () => headMeta("Contact Us", "Tell VisaNix where you are going, why you are travelling and when you plan to travel."),
  component: Contact,
});

interface ContactInfo {
  phone: string;
  email: string;
  alt_email: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

interface SocialMedia {
  id: number;
  platform: string;
  url: string;
  icon: string;
  active: number;
}

function Contact() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [contactInfo, setContactInfo] = useState<ContactInfo | null>(null);
  const [socialMedia, setSocialMedia] = useState<SocialMedia[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    destination: "",
    purpose: "",
    date: "",
    type: "",
    message: "",
  });

  useEffect(() => {
    loadContactData();
  }, []);

  const loadContactData = async () => {
    try {
      const [contactRes, socialRes] = await Promise.all([
        fetch(`${API_BASE}/api/contact-api.php?action=contact`),
        fetch(`${API_BASE}/api/contact-api.php?action=social`)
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
      console.error("Error loading contact data:", err);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validate required fields
    if (!formData.name.trim() || !formData.mobile.trim() || !formData.email.trim() ||
        !formData.destination.trim() || !formData.purpose.trim() || !formData.date.trim() ||
        !formData.type.trim()) {
      setError("Please fill in all required fields");
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          name: formData.name,
          email: formData.email,
          mobile: formData.mobile,
          destination: formData.destination,
          purpose: formData.purpose,
          travel_date: formData.date,
          visa_type: formData.type,
          message: formData.message,
          subject: `New Visa Enquiry from ${formData.name}`,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setSent(true);
        setFormData({
          name: "",
          mobile: "",
          email: "",
          destination: "",
          purpose: "",
          date: "",
          type: "",
          message: "",
        });
      } else {
        setError("Failed to send enquiry. Please try again.");
      }
    } catch (err) {
      setError("Error submitting form. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <section style={{ padding: "100px 0 60px", background: "var(--hero)", color: "var(--hero-foreground)" }}>
        <div className="site-container">
          <p style={{ textTransform: "uppercase", letterSpacing: ".18em", fontSize: ".68rem", fontWeight: "600", color: "var(--primary)", marginBottom: "10px" }}>
            Let's make your visa journey easier
          </p>
          <h1 style={{ fontSize: "2.5rem", marginBottom: "15px", fontFamily: "var(--font-display)", fontWeight: "400" }}>
            Your destination. <span style={{ color: "var(--primary)" }}>Our guidance.</span>
          </h1>
          <p style={{ maxWidth: "560px", color: "color-mix(in oklab,var(--hero-foreground) 80%,transparent)", fontSize: "1rem", lineHeight: "1.6" }}>
            Have a destination in mind? Tell us where you're going, why you're travelling and when you plan to travel. Our team will help you understand the next steps.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="site-container contact-grid">
          <aside>
            <Eyebrow>Contact VisaNix</Eyebrow>
            <h2>Visa made effortless.</h2>
            {contactInfo && (
              <>
                <div className="contact-detail">
                  <MapPin />
                  <p>
                    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${contactInfo.address}, ${contactInfo.city}, ${contactInfo.state} ${contactInfo.zip}, ${contactInfo.country}`)}`} target="_blank" rel="noopener noreferrer">
                      {contactInfo.address}, {contactInfo.city}, {contactInfo.state} {contactInfo.zip}, {contactInfo.country}
                    </a>
                  </p>
                </div>
                <div className="contact-detail office-hours">
                  <Clock />
                  <div>
                    <strong>Doors Open</strong>
                    <p>Mon–Fri: 10:00 AM – 7:00 PM</p>
                    <p>Saturdays: 10:00 AM – 4:00 PM</p>
                  </div>
                </div>
                <div className="contact-detail">
                  <Phone />
                  <a href={`tel:${contactInfo.phone.replace(/\s/g, '')}`}>{contactInfo.phone}</a>
                </div>
                <div className="contact-detail">
                  <Mail />
                  <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
                </div>
                {contactInfo.alt_email && (
                  <div className="contact-detail">
                    <Mail />
                    <a href={`mailto:${contactInfo.alt_email}`}>{contactInfo.alt_email} <small>(Trouvaille)</small></a>
                  </div>
                )}
              </>
            )}
            <div className="contact-detail">
              <Globe />
              <a href="https://www.visanix.in">www.visanix.in</a>
            </div>
            <div className="contact-social">
              <span>Follow Trouvaille</span>
              <div className="footer-social">
                {socialMedia.length > 0 ? (
                  socialMedia.map((social) => {
                    if (social.platform.toLowerCase() === 'instagram') {
                      return <a key={social.id} href={social.url} target="_blank" rel="noopener noreferrer" aria-label="Trouvaille on Instagram"><Instagram /></a>;
                    } else if (social.platform.toLowerCase() === 'linkedin') {
                      return <a key={social.id} href={social.url} target="_blank" rel="noopener noreferrer" aria-label="Trouvaille on LinkedIn"><Linkedin /></a>;
                    } else if (social.platform.toLowerCase() === 'facebook') {
                      return <a key={social.id} href={social.url} target="_blank" rel="noopener noreferrer" aria-label="Trouvaille on Facebook"><Facebook /></a>;
                    }
                    return null;
                  })
                ) : (
                  <>
                    <a href="https://www.instagram.com/trouvailleservices/" target="_blank" rel="noopener noreferrer" aria-label="Trouvaille on Instagram">
                      <Instagram />
                    </a>
                    <a href="https://www.linkedin.com/in/trouvaille-visa-services-b500b437a/" target="_blank" rel="noopener noreferrer" aria-label="Trouvaille on LinkedIn">
                      <Linkedin />
                    </a>
                    <a href="https://www.facebook.com/profile.php?id=61597740876054" target="_blank" rel="noopener noreferrer" aria-label="Trouvaille on Facebook">
                      <Facebook />
                    </a>
                  </>
                )}
              </div>
            </div>
          </aside>

          {sent ? (
        <div className="success-panel">
          <CheckCircle2 />
          <h2>Thank you!</h2>
          <p>✅ Your enquiry has been sent successfully!</p>
          <p style={{ fontSize: "0.9rem", color: "var(--muted-foreground)" }}>
            We've sent confirmation to <strong>{formData.email}</strong>. Our team will contact you within 24 hours.
          </p>
          <Button onClick={() => setSent(false)} variant="outline">
            Send another enquiry
          </Button>
        </div>
      ) : (
        <form className="enquiry-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div
              className="form-wide"
              style={{
                background: "var(--destructive)",
                color: "white",
                padding: "12px",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <div>
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <Label htmlFor="mobile">Mobile number *</Label>
            <Input
              id="mobile"
              type="tel"
              value={formData.mobile}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <Label htmlFor="email">Email address *</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <Label htmlFor="destination">Destination *</Label>
            <Input
              id="destination"
              value={formData.destination}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <Label htmlFor="purpose">Purpose of travel *</Label>
            <Input
              id="purpose"
              value={formData.purpose}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <Label htmlFor="date">Expected travel date *</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-wide">
            <Label htmlFor="type">Visa type *</Label>
            <Input
              id="type"
              value={formData.type}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-wide">
            <Label htmlFor="message">Message (optional)</Label>
            <Textarea
              id="message"
              rows={5}
              value={formData.message}
              onChange={handleChange}
            />
          </div>

          <Button
            type="submit"
            variant="hero"
            size="lg"
            disabled={loading}
            style={{ width: "100%" }}
          >
            {loading ? "Sending..." : "Submit enquiry"}
          </Button>
        </form>
        )}
        </div>
      </section>
    </>
  );
}