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
  website?: string;
}

interface SocialMedia {
  id: number;
  platform: string;
  url: string;
  icon: string;
  active: number;
}

interface Branch {
  id: number;
  name: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  is_active: number;
}

function Contact() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [contactInfo, setContactInfo] = useState<ContactInfo | null>(null);
  const [socialMedia, setSocialMedia] = useState<SocialMedia[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [contactLoading, setContactLoading] = useState(true);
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
    loadBranches();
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
    } finally {
      setContactLoading(false);
    }
  };

  const loadBranches = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/branches-api.php?action=list`);
      const data = await response.json();
      if (data.success && data.data) {
        setBranches(data.data);
      }
    } catch (err) {
      console.error("Error loading branches:", err);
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
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
      `}</style>
      <section style={{ padding: "100px 0 60px", background: "var(--hero)", color: "var(--hero-foreground)" }}>
        <div className="site-container">
          <p style={{ textTransform: "uppercase", letterSpacing: ".18em", fontSize: ".68rem", fontWeight: "600", color: "var(--primary)", marginBottom: "10px" }}>
            Get in Touch
          </p>
          <h1 style={{ fontSize: "2.5rem", marginBottom: "15px", fontFamily: "var(--font-display)", fontWeight: "400" }}>
            Contact <span style={{ color: "var(--primary)" }}>VisaNix</span>
          </h1>
          <p style={{ maxWidth: "560px", color: "color-mix(in oklab,var(--hero-foreground) 80%,transparent)", fontSize: "1rem", lineHeight: "1.6" }}>
            Tell us where you're going, why you're travelling, and when you plan to travel. Our visa experts are ready to help.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="site-container">
          <div style={{ display: "flex", flexDirection: "row", gap: "60px", alignItems: "flex-start", flexWrap: "wrap" }} className="contact-layout">
            <div style={{ order: 1, minWidth: "0" }} className="contact-form-wrapper">
              <h2 style={{ marginBottom: "30px", textAlign: "center" }}>Send us an Enquiry</h2>

              {sent ? (
                <div style={{ padding: "30px", background: "var(--secondary)", borderRadius: "8px", textAlign: "center" }}>
                  <CheckCircle2 size={48} style={{ color: "var(--primary)", margin: "0 auto 15px" }} />
                  <h3 style={{ marginBottom: "10px" }}>Thank You!</h3>
                  <p>We've received your enquiry and will get back to you shortly.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} style={{ display: "grid", gap: "15px" }}>
                  {error && (
                    <div style={{ padding: "12px", background: "var(--destructive-light, #fee)", color: "var(--destructive, #c33)", borderRadius: "4px", fontSize: "0.9rem", display: "flex", gap: "8px" }}>
                      <AlertCircle size={18} style={{ flexShrink: 0 }} />
                      {error}
                    </div>
                  )}

                  <div>
                    <Label htmlFor="name">Name *</Label>
                    <Input id="name" value={formData.name} onChange={handleChange} placeholder="Your name" />
                  </div>

                  <div>
                    <Label htmlFor="mobile">Mobile Number *</Label>
                    <Input id="mobile" type="tel" value={formData.mobile} onChange={handleChange} placeholder="+91 XXXXX XXXXX" />
                  </div>

                  <div>
                    <Label htmlFor="email">Email Address *</Label>
                    <Input id="email" type="email" value={formData.email} onChange={handleChange} placeholder="your@email.com" />
                  </div>

                  <div>
                    <Label htmlFor="destination">Destination Country *</Label>
                    <Input id="destination" value={formData.destination} onChange={handleChange} placeholder="e.g., Canada, USA, UK" />
                  </div>

                  <div>
                    <Label htmlFor="purpose">Purpose of Travel *</Label>
                    <Input id="purpose" value={formData.purpose} onChange={handleChange} placeholder="e.g., Work, Study, Tourism" />
                  </div>

                  <div>
                    <Label htmlFor="date">Planned Travel Date *</Label>
                    <Input id="date" type="date" value={formData.date} onChange={handleChange} />
                  </div>

                  <div>
                    <Label htmlFor="type">Visa Type Required *</Label>
                    <Input id="type" value={formData.type} onChange={handleChange} placeholder="e.g., Work Visa, Study Visa" />
                  </div>

                  <div>
                    <Label htmlFor="message">Additional Message (Optional)</Label>
                    <Textarea id="message" value={formData.message} onChange={handleChange} placeholder="Tell us more about your requirements..." style={{ minHeight: "100px" }} />
                  </div>

                  <Button type="submit" disabled={loading} variant="hero" size="lg">
                    {loading ? "Sending..." : "Send Enquiry"}
                  </Button>
                </form>
              )}
            </div>

            <div style={{ order: 2, minWidth: "0" }} className="contact-info-wrapper">
              <h2 style={{ marginBottom: "30px", textAlign: "center" }}>Contact Information</h2>

              {contactLoading ? (
                <div style={{ display: "grid", gap: "15px" }}>
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} style={{ display: "flex", gap: "15px", padding: "16px", background: "var(--secondary)", borderRadius: "8px", border: "1px solid var(--border)", animation: "pulse 2s infinite" }}>
                      <div style={{ width: "48px", height: "48px", background: "var(--border)", borderRadius: "50%", flexShrink: 0 }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ height: "12px", background: "var(--border)", borderRadius: "4px", marginBottom: "8px", width: "60%" }} />
                        <div style={{ height: "16px", background: "var(--border)", borderRadius: "4px", width: "80%" }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : contactInfo && (
                <div style={{ display: "grid", gap: "15px" }}>
                  {contactInfo.phone && (
                    <div style={{ display: "flex", gap: "15px", padding: "16px", background: "var(--secondary)", borderRadius: "8px", border: "1px solid var(--border)", transition: "all 0.3s", cursor: "pointer" }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--primary)"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)"; }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.boxShadow = "none"; }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "48px", height: "48px", background: "var(--primary)", borderRadius: "50%", flexShrink: 0 }}>
                        <Phone size={24} style={{ color: "white" }} />
                      </div>
                      <div>
                        <p style={{ fontSize: "0.85rem", color: "var(--muted-foreground)", margin: "0 0 6px", fontWeight: "500", textTransform: "uppercase", letterSpacing: "0.5px" }}>Phone</p>
                        <a href={`tel:${contactInfo.phone}`} style={{ fontWeight: "600", color: "var(--hero)", fontSize: "1.05rem", textDecoration: "none" }}>
                          {contactInfo.phone}
                        </a>
                      </div>
                    </div>
                  )}

                  {contactInfo.email && (
                    <div style={{ display: "flex", gap: "15px", padding: "16px", background: "var(--secondary)", borderRadius: "8px", border: "1px solid var(--border)", transition: "all 0.3s", cursor: "pointer" }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--primary)"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)"; }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.boxShadow = "none"; }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "48px", height: "48px", background: "var(--primary)", borderRadius: "50%", flexShrink: 0 }}>
                        <Mail size={24} style={{ color: "white" }} />
                      </div>
                      <div>
                        <p style={{ fontSize: "0.85rem", color: "var(--muted-foreground)", margin: "0 0 6px", fontWeight: "500", textTransform: "uppercase", letterSpacing: "0.5px" }}>Email</p>
                        <a href={`mailto:${contactInfo.email}`} style={{ fontWeight: "600", color: "var(--hero)", fontSize: "1.05rem", textDecoration: "none" }}>
                          {contactInfo.email}
                        </a>
                      </div>
                    </div>
                  )}

                  {contactInfo.alt_email && (
                    <div style={{ display: "flex", gap: "15px", padding: "16px", background: "var(--secondary)", borderRadius: "8px", border: "1px solid var(--border)", transition: "all 0.3s", cursor: "pointer" }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--primary)"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)"; }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.boxShadow = "none"; }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "48px", height: "48px", background: "var(--primary)", borderRadius: "50%", flexShrink: 0 }}>
                        <Mail size={24} style={{ color: "white" }} />
                      </div>
                      <div>
                        <p style={{ fontSize: "0.85rem", color: "var(--muted-foreground)", margin: "0 0 6px", fontWeight: "500", textTransform: "uppercase", letterSpacing: "0.5px" }}>Alternative Email</p>
                        <a href={`mailto:${contactInfo.alt_email}`} style={{ fontWeight: "600", color: "var(--hero)", fontSize: "1.05rem", textDecoration: "none" }}>
                          {contactInfo.alt_email}
                        </a>
                      </div>
                    </div>
                  )}

                  {contactInfo.address && (
                    <div style={{ display: "flex", gap: "15px", padding: "16px", background: "var(--secondary)", borderRadius: "8px", border: "1px solid var(--border)", transition: "all 0.3s", cursor: "pointer" }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--primary)"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)"; }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.boxShadow = "none"; }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "48px", height: "48px", background: "var(--primary)", borderRadius: "50%", flexShrink: 0 }}>
                        <MapPin size={24} style={{ color: "white" }} />
                      </div>
                      <div>
                        <p style={{ fontSize: "0.85rem", color: "var(--muted-foreground)", margin: "0 0 6px", fontWeight: "500", textTransform: "uppercase", letterSpacing: "0.5px" }}>Address</p>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${contactInfo.address}, ${contactInfo.city}, ${contactInfo.state} ${contactInfo.zip}, ${contactInfo.country}`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontWeight: "600", color: "var(--hero)", fontSize: "1.05rem", textDecoration: "none" }}
                        >
                          {contactInfo.address}
                        </a>
                      </div>
                    </div>
                  )}

                  {contactInfo.website && (
                    <div style={{ display: "flex", gap: "15px", padding: "16px", background: "var(--secondary)", borderRadius: "8px", border: "1px solid var(--border)", transition: "all 0.3s", cursor: "pointer" }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--primary)"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)"; }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.boxShadow = "none"; }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "48px", height: "48px", background: "var(--primary)", borderRadius: "50%", flexShrink: 0 }}>
                        <Globe size={24} style={{ color: "white" }} />
                      </div>
                      <div>
                        <p style={{ fontSize: "0.85rem", color: "var(--muted-foreground)", margin: "0 0 6px", fontWeight: "500", textTransform: "uppercase", letterSpacing: "0.5px" }}>Website</p>
                        <a href={contactInfo.website} target="_blank" rel="noopener noreferrer" style={{ fontWeight: "600", color: "var(--hero)", fontSize: "1.05rem", textDecoration: "none" }}>
                          {contactInfo.website.replace(/^https?:\/\//, "")}
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {socialMedia.length > 0 && (
                <div style={{ marginTop: "30px", paddingTop: "30px", borderTop: "1px solid var(--border)", textAlign: "center" }}>
                  <p style={{ fontSize: "0.85rem", color: "var(--muted-foreground)", marginBottom: "20px", fontWeight: "500", textTransform: "uppercase", letterSpacing: "0.5px" }}>Follow Us on Social Media</p>
                  <div style={{ display: "flex", gap: "20px", justifyContent: "center", flexWrap: "wrap" }}>
                    {socialMedia.map((social) => {
                      const iconProps = { size: 24, style: { color: "white" } };
                      let icon = <Globe {...iconProps} />;
                      let platform = "Website";
                      if (social.platform.toLowerCase().includes("facebook")) {
                        icon = <Facebook {...iconProps} />;
                        platform = "Facebook";
                      }
                      if (social.platform.toLowerCase().includes("instagram")) {
                        icon = <Instagram {...iconProps} />;
                        platform = "Instagram";
                      }
                      if (social.platform.toLowerCase().includes("linkedin")) {
                        icon = <Linkedin {...iconProps} />;
                        platform = "LinkedIn";
                      }

                      return (
                        <a key={social.id} href={social.url} target="_blank" rel="noopener noreferrer" title={platform} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "56px", height: "56px", background: "var(--primary)", borderRadius: "50%", border: "none", transition: "all 0.3s", cursor: "pointer", textDecoration: "none" }} onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.15)"; e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.2)"; }} onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "none"; }}>
                          {icon}
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {branches.length > 0 && (
        <section className="section" style={{ background: "var(--secondary)" }}>
          <div className="site-container">
            <h2 style={{ textAlign: "center", marginBottom: "40px" }}>Our Branches</h2>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "30px" }}>
              {branches.map((branch) => (
                <div
                  key={branch.id}
                  style={{
                    background: "var(--background)",
                    padding: "25px",
                    borderRadius: "8px",
                    border: "1px solid var(--border)",
                    transition: "transform 0.3s, box-shadow 0.3s"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-8px)";
                    e.currentTarget.style.boxShadow = "0 12px 24px rgba(0,0,0,0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "none";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <h3 style={{ marginBottom: "12px", color: "var(--hero)" }}>{branch.name}</h3>

                  <div style={{ display: "flex", gap: "10px", marginBottom: "15px", fontSize: "0.9rem" }}>
                    <MapPin size={18} style={{ color: "var(--primary)", flexShrink: 0 }} />
                    <div>
                      <p style={{ margin: 0, fontWeight: "600" }}>{branch.city}</p>
                      <p style={{ margin: "4px 0 0", color: "var(--muted-foreground)" }}>{branch.address}</p>
                    </div>
                  </div>

                  {branch.phone && (
                    <div style={{ display: "flex", gap: "10px", marginBottom: "10px", fontSize: "0.9rem" }}>
                      <Phone size={18} style={{ color: "var(--primary)", flexShrink: 0 }} />
                      <a href={`tel:${branch.phone}`} style={{ color: "var(--hero)", textDecoration: "none", fontWeight: "500" }}>
                        {branch.phone}
                      </a>
                    </div>
                  )}

                  {branch.email && (
                    <div style={{ display: "flex", gap: "10px", fontSize: "0.9rem" }}>
                      <Mail size={18} style={{ color: "var(--primary)", flexShrink: 0 }} />
                      <a href={`mailto:${branch.email}`} style={{ color: "var(--hero)", textDecoration: "none", fontWeight: "500" }}>
                        {branch.email}
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
