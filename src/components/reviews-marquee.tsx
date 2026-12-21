import { Quote, Star } from "lucide-react";
import { Eyebrow, ScriptWord } from "@/components/page-primitives";
import { testimonials } from "@/lib/site-data";

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase();
}

function Card({ name, quote, rating = 5 }: { name: string; quote: string; rating?: number }) {
  return <figure className="review-card">
    <span className="review-quote-icon" aria-hidden="true"><Quote /></span>
    <blockquote>&ldquo;{quote}&rdquo;</blockquote>
    <div className="review-stars" role="img" aria-label={`${rating} out of 5 stars`}>{Array.from({ length: rating }, (_, i) => <Star key={i} />)}</div>
    <figcaption><span className="review-avatar" aria-hidden="true">{initials(name)}</span><span><strong>{name}</strong><small>Verified client</small></span></figcaption>
  </figure>;
}

export function ReviewsMarquee() {
  if (!testimonials.length) return null;
  return <section className="section reviews-section" aria-label="Client reviews">
    <div className="site-container section-heading"><Eyebrow>Reviews</Eyebrow><h2>What our clients <ScriptWord>say.</ScriptWord></h2></div>
    <div className="reviews-marquee">
      <div className="reviews-track">
        {testimonials.map(t => <Card key={t.name} {...t} />)}
        <div className="reviews-copy" aria-hidden="true">{testimonials.map(t => <Card key={t.name} {...t} />)}</div>
      </div>
    </div>
  </section>;
}
