import { whatsappUrl } from "@/lib/site-data";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Eyebrow({children}:{children:React.ReactNode}) { return <p className="eyebrow">{children}</p>; }
export function ScriptWord({children}:{children:React.ReactNode}) { return <span className="script-word">{children}</span>; }
export function PageHero({eyebrow,title,accent,copy,image,compact,className}:{eyebrow:string,title:string,accent?:string,copy:string,image?:string,compact?:boolean,className?:string}) {
 return <section className={["page-hero", compact && "compact", className].filter(Boolean).join(" ")}><div className="site-container page-hero-grid"><div className="reveal"><Eyebrow>{eyebrow}</Eyebrow><h1>{title} {accent && <ScriptWord>{accent}</ScriptWord>}</h1><p>{copy}</p></div>{image && <img src={image} alt="" width={800} height={600} />}</div></section>;
}
export function CTA({title="Ready to start your Travel journey?",copy="Don't let complicated process stand between you and your destination."}:{title?:string,copy?:string}) {
 return <section className="cta-band"><div className="site-container"><Eyebrow>Beyond Borders, Beyond Expectations.</Eyebrow><h2>{title}</h2><p>{copy}</p><Button asChild variant="hero" size="lg"><a href={whatsappUrl} target="_blank" rel="noopener noreferrer">Get Assistance <ArrowRight /></a></Button></div></section>;
}
export function ServiceDetail({eyebrow,title,accent,copy,image,children,ctaTitle,ctaCopy}:{eyebrow:string,title:string,accent?:string|undefined,copy:string,image?:string|undefined,children?:React.ReactNode,ctaTitle?:string|undefined,ctaCopy?:string|undefined}) {
 const cta={...(ctaTitle?{title:ctaTitle}:{}),...(ctaCopy?{copy:ctaCopy}:{})};
 return <><PageHero eyebrow={eyebrow} title={title} copy={copy} {...(accent?{accent}:{})} {...(image?{image}:{})}/>{children}<CTA {...cta}/></>;
}
export function BulletList({items}:{items:string[]}) { return <ul className="check-list">{items.map((x,i)=><li key={x} style={{"--i":i} as React.CSSProperties}><CheckCircle2 />{x}</li>)}</ul>; }
export function Meta({title,description}:{title:string,description:string}) { return null; }
export const headMeta = (title:string, description:string) => ({meta:[{title:`${title} — VisaNix`},{name:"description",content:description},{property:"og:title",content:`${title} — VisaNix`},{property:"og:description",content:description},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary_large_image"}]});