import akankshaSinghBasketball from "@/assets/clients/akanksha-singh-basketball.png";
import emkay from "@/assets/clients/emkay.png";
import gisb from "@/assets/clients/gisb.png";
import heritageMarble from "@/assets/clients/heritage-marble.png";
import igtdExim from "@/assets/clients/igtd-exim.png";
import indiaOnTrack from "@/assets/clients/india-on-track.png";
import indianOdyssey from "@/assets/clients/indian-odyssey.png";
import inframarket from "@/assets/clients/inframarket.png";
import kyoorius from "@/assets/clients/kyoorius.png";
import motorover from "@/assets/clients/motorover.png";
import nineByNine from "@/assets/clients/nine-by-nine.png";
import pml from "@/assets/clients/pml.png";
import vedam from "@/assets/clients/vedam.png";
import venusMetal from "@/assets/clients/venus-metal.png";
import { Anchor, BedDouble, BookOpenCheck, BriefcaseBusiness, CalendarDays, FileCheck2, GraduationCap, Handshake, Map, Palmtree, Plane, ShieldCheck, Stamp, Trophy } from "lucide-react";

export const services = [
  { icon: Plane, title: "Visa Facilitation", to: "/visanix", hash: "visa-facilitation", copy: "Professional assistance throughout the visa application process, from understanding requirements to submission and tracking for Corporates, Travel Partners & Travellers." },
  { icon: Handshake, title: "Meet and Assist", to: "/visanix", hash: "meet-and-assist", copy: "Personalised assistance throughout the visa application process, ensuring a smooth, hassle-free, and seamless experience from submission to completion." },
  { icon: CalendarDays, title: "MICE", to: "/trouvaille", hash: "mice", copy: "End-to-end MICE solutions for corporate meetings, incentive trips, conferences, exhibitions and business events" },
  { icon: Stamp, title: "Apostille and Attestation Services", to: "/visanix", hash: "apostille-attestation", copy: "Comprehensive assistance with Apostille, document attestation, and legalisation procedures, ensuring documents meet the necessary authentication requirements for international use." },
  { icon: ShieldCheck, title: "Travel Insurance", to: "/visanix", hash: "travel-insurance", copy: "Travel insurance solutions offering financial protection and peace of mind throughout your journey." },
  { icon: BedDouble, title: "Flights and Stay", to: "/trouvaille", hash: "flights-and-stay", copy: "End-to-end flight and accommodation arrangements tailored to your travel needs, ensuring comfort, convenience, and seamless travel planning." },
  { icon: Palmtree, title: "Holiday Packages", to: "/trouvaille", hash: "holiday-packages", copy: "Curated holiday packages offering seamless travel experiences, personalised itineraries, and memorable journeys worldwide." },
  { icon: BookOpenCheck, title: "Passport Services", to: "/visanix", hash: "passport-services", copy: "Assistance with applicable passport-related services." },
] as const;

export const visaTypes = [
  { icon: Map, title: "Tourist Visa", copy: "Documentation and application guidance for international holidays and leisure travel." },
  { icon: BriefcaseBusiness, title: "Business Visa", copy: "Support for eligible meetings, conferences, exhibitions, training and corporate visits." },
  { icon: GraduationCap, title: "Student Visa", copy: "Documentation and application guidance for students preparing to study overseas." },
  { icon: FileCheck2, title: "Visa Reapplication", copy: "Review of available refusal information and support preparing a potential future application." },
  { icon: Anchor, title: "Seaman Visa", copy: "Dedicated visa assistance for seafarers joining vessels, transiting internationally, and travelling for maritime assignments worldwide." },
  { icon: Trophy, title: "Sports Visa", copy: "Comprehensive visa and travel support for athletes, sports professionals, officials, judges, and adjudicators participating in international sporting events, tournaments, and competitions." },
];

export const cares = [
  ["C", "Customer First", "Your journey, your needs and your peace of mind come first."],
  ["A", "Accountable", "We take ownership and keep our commitments."],
  ["R", "Reliable", "Dependable guidance, consistent support and clear communication."],
  ["E", "Empathetic", "We listen, understand and support you with care."],
  ["S", "Solution Driven", "We look for practical, compliant and simpler ways forward."],
];

export const caresDetailed = [
  ["C", "Customer First", "Your journey comes first. We put our clients at the centre of every decision and take time to understand their requirements, plans and concerns."],
  ["A", "Accountable", "We take ownership. We believe in responsibility, clear communication and following through on our commitments."],
  ["R", "Reliable", "You can count on us. We strive to provide dependable guidance, accurate information and consistent support at every stage."],
  ["E", "Empathetic", "We understand what the journey means to you. We listen, understand concerns and provide support with patience, respect and care."],
  ["S", "Solution Driven", "We look for better ways forward. We focus on practical, compliant and simpler solutions when navigating visa and documentation processes."],
];

export const whyChoose = [
  ["Specialised visa focus", "Dedicated to visas and travel documentation."],
  ["Professional guidance", "Clear support through the application process."],
  ["Documentation focus", "Attention to completeness, consistency and relevance."],
  ["Structured process", "A systematic approach to each stage."],
  ["Transparent communication", "Keeping clients informed."],
  ["Individual and corporate support", "Services for travellers, businesses and travel partners."],
];

export const destinations = ["Europe", "North & South America", "Asia", "Australia & New Zealand", "Middle East"];

export const faq = [
  ["What does VisaNix do?", "VisaNix provides visa facilitation, documentation assistance, application guidance, Apostille and Attestation support and related travel documentation services."],
  ["Does VisaNix guarantee visa approval?", "No. Visa approval is solely at the discretion of the relevant embassy, consulate or immigration authority. VisaNix does not guarantee visa approval."],
  ["Which countries does VisaNix handle?", "We support a wide range of destinations worldwide, subject to the applicable visa category and service availability."],
  ["Can you help with visa documentation?", "Yes. We provide guidance regarding applicable documentation and assist with organising and reviewing documents."],
  ["Can you help with visa appointments?", "Where appointment procedures apply, we provide guidance and assistance with the relevant process."],
  ["Do you provide Apostille services?", "Yes. VisaNix provides Apostille assistance for applicable documents and destinations."],
  ["Do you provide Attestation services?", "Yes. We provide assistance with applicable document attestation and legalisation procedures."],
  ["Can you assist companies with employee visas?", "Yes. We provide corporate visa facilitation and documentation support for eligible business travellers and employees."],
  ["Can travel agencies partner with VisaNix?", "Yes. VisaNix provides specialised visa and documentation support for travel partners."],
  ["How long does visa processing take?", "Processing times vary by country, visa category, season, application volume and the relevant authority. Processing times are controlled by the respective embassy, consulate or immigration authority."],
  ["Does VisaNix guarantee expedited processing?", "No. Expedited processing is subject to the policies and availability of the relevant authority."],
  ["What happens if my visa is refused?", "We can help you understand the refusal communication and discuss possible next steps. A refusal does not automatically mean that a future application will be successful."],
];

export const disclaimer = "Visa approval is solely at the discretion of the relevant embassy, consulate or immigration authority. VisaNix does not guarantee visa approval, appointment availability or processing timelines.";
// Add real entries here; sections show a "coming soon" note while these are empty.
export const brandsWeWorkWith: { name: string; logo: string }[] = [
  { name: "Global Institute of Sports Business", logo: gisb },
  { name: "Heritage Marble", logo: heritageMarble },
  { name: "Motorover", logo: motorover },
  { name: "Venus Metal Corporation", logo: venusMetal },
  { name: "Vedam", logo: vedam },
  { name: "India On Track", logo: indiaOnTrack },
  { name: "Indian Odyssey", logo: indianOdyssey },
  { name: "Infra.Market", logo: inframarket },
  { name: "Kyoorius", logo: kyoorius },
  { name: "PML", logo: pml },
  { name: "Emkay", logo: emkay },
  { name: "99 Nine by Nine", logo: nineByNine },
  { name: "Akanksha Singh Basketball", logo: akankshaSinghBasketball },
  { name: "IGTD EXIM", logo: igtdExim },
];
export const testimonials: { quote: string; name: string; rating?: number }[] = [
  { name: "Venessa Dcunha", rating: 5, quote: "We had a wonderful time working with Trouvaille when we were planning our international holiday. They made the visa application process truly stress-free and seamless. Timely follow-ups, clear instructions and kind, thoughtful staff made working with them feel pleasant. Their pricing too is reasonable and the staff is quite prompt and responsive. We communicated in English and Hindi." },
  { name: "Conrad Fernandes", rating: 5, quote: "Had a great experience with Trouvaille for my trip planning and arrangements." },
  { name: "Sagar Mirchandani", rating: 5, quote: "What an apt way of visa service and documentation 😊❤️. Got my wife’s and my UK standard visitor visa within minimal time span !! all credits to Trouvaille !!!" },
  { name: "S C", rating: 5, quote: "My experience of availing the services of Trouvaille for my UK visa was indeed amazing from the word go. Fantastic team coordination. Very happy with their services. Thank you Trouvaille team." },
  { name: "Varun Chadha", rating: 5, quote: "Excellent and efficient travel agency. Recieved all visas without a hitch. Prompt and responsive customer service. Highly recommend." },
  { name: "Dixit P Sutariya", rating: 5, quote: "I had a wonderful experience with my Japan visa processing. I was referred to their services by my sister, and I’m glad I chose them! Christina and Naseem were extremely helpful, professional, and supportive throughout the entire process. They guided me at every step, patiently answered all my queries, and made the process smooth and hassle-free. Really appreciate their assistance and coordination. Highly recommend their services to anyone planning to apply for a visa!" },
];
export const news: { title: string; copy: string }[] = [];
export const featuredProjects: { title: string; copy: string }[] = [];

export const whatsappUrl = "https://wa.me/918591707679?text=" + encodeURIComponent("Hello VisaNix, I would like visa assistance.");
