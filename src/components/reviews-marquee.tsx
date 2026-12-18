import { Star } from "lucide-react";
import { Eyebrow, ScriptWord } from "@/components/page-primitives";
import { testimonials } from "@/lib/site-data";

function Card({ name, quote, rating }: { name: string; quote: string; rating?: number | undefined }) {
  return <figure className="review-card">
    {rating ? <div className="review-stars" role="img" aria-label={`${rating} out of 5 stars`}>{Array.from({ length: rating }, (_, i) => <Star key={i} />)}</div> : null}
    <blockquote>{quote}</blockquote>
    <figcaption>{name}</figcaption>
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
