import { Calendar, Clock, Copy, MapPin, Navigation } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { fmtDate, fmtLongDate, type Settings } from "@/lib/wedding";
import { publishedFaq, publishedMoments, venueMaps, type StoryMoment } from "@/lib/wedding-content";
import { safeExternalUrl } from "@/lib/wedding-rules";

export function StoryTimeline({ moments }: { moments: StoryMoment[] }) {
  const entries = publishedMoments(moments);
  if (!entries.length) return null;
  return <div className="mx-auto max-w-4xl px-6 pb-20"><ol className="space-y-12 border-l border-primary/30">{entries.map(entry => <li key={entry.id} className="relative pl-6 sm:pl-10"><span className="absolute -left-1.5 top-2 h-3 w-3 rounded-full bg-primary" /><div className={`grid gap-6 ${entry.image ? "md:grid-cols-2" : ""}`}><div>{entry.date && <p className="eyebrow">{fmtDate(entry.date)}</p>}<h3 className="mt-2 break-words text-3xl">{entry.title}</h3>{entry.text && <p className="mt-4 whitespace-pre-line break-words leading-relaxed text-muted-foreground">{entry.text}</p>}</div>{safeExternalUrl(entry.image) && <figure><img src={safeExternalUrl(entry.image)} alt={entry.caption || entry.title} loading="lazy" className="aspect-[4/3] w-full rounded-sm object-cover" />{entry.caption && <figcaption className="mt-2 break-words text-sm text-muted-foreground">{entry.caption}</figcaption>}</figure>}</div></li>)}</ol></div>;
}

export function WeddingDetails({ settings }: { settings: Settings }) {
  return <section id="evento" className="bg-secondary/50 px-6 py-20"><div className="mx-auto max-w-5xl"><div className="text-center"><p className="eyebrow">Onde e quando</p><h2 className="mt-3 text-4xl">O grande dia</h2></div><div className="mt-12 grid gap-12 md:grid-cols-2">{(["ceremony", "reception"] as const).map(key => {
    const venue = settings[key];
    const maps = venueMaps(venue.place, venue.address);
    const date = venue.date || settings.date;
    return <article key={key} className="min-w-0"><h3 className="break-words text-3xl">{venue.title || (key === "ceremony" ? "Cerimônia" : "Recepção")}</h3>{safeExternalUrl(venue.image ?? "") && <img src={safeExternalUrl(venue.image ?? "")} alt={venue.place || "Local do evento"} className="mt-5 aspect-[4/3] w-full rounded-sm object-cover" loading="lazy" />}<div className="mt-5 space-y-3 text-sm text-muted-foreground">{date && <p className="flex items-center gap-2"><Calendar className="h-4 w-4 shrink-0 text-gold" /><span className="first-letter:uppercase">{fmtLongDate(date)}</span></p>}{venue.time && <p className="flex items-center gap-2"><Clock className="h-4 w-4 shrink-0 text-gold" />{venue.time}</p>}{(venue.place || venue.address) && <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><span className="break-words"><span className="text-foreground">{venue.place}</span>{venue.address && <><br />{venue.address}</>}</span></p>}{venue.notes && <p className="whitespace-pre-line break-words leading-relaxed">{venue.notes}</p>}</div>{([ ["parking", "Estacionamento"], ["accessibility", "Acessibilidade"], ["recommendations", "Para nossos convidados"] ] as const).map(([field, label]) => venue[field] ? <div key={field} className="mt-5"><h4 className="text-lg">{label}</h4><p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-muted-foreground">{venue[field]}</p></div> : null)}{maps && <><div className="mt-6 flex flex-wrap gap-2"><Button asChild variant="outline"><a href={maps.directions} target="_blank" rel="noreferrer"><Navigation className="h-4 w-4" />Abrir rota</a></Button>{venue.address && <Button variant="ghost" onClick={async () => { try { await navigator.clipboard.writeText(venue.address); toast.success("Endereço copiado!"); } catch { toast.error("Não foi possível copiar o endereço."); } }}><Copy className="h-4 w-4" />Copiar endereço</Button>}</div><iframe title={`Mapa · ${venue.title || (key === "ceremony" ? "Cerimônia" : "Recepção")}`} src={maps.embed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="mt-5 h-64 w-full rounded-sm border-0" /></>}</article>;
  })}</div></div></section>;
}

export function WeddingFaq({ entries }: { entries: Settings["faq"] }) {
  const questions = publishedFaq(entries);
  if (!questions.length) return null;
  return <section id="perguntas" className="px-6 py-20"><div className="mx-auto max-w-3xl"><div className="text-center"><p className="eyebrow">Antes do grande dia</p><h2 className="mt-3 text-4xl">Perguntas frequentes</h2></div><Accordion type="multiple" className="mt-10">{questions.map(entry => <AccordionItem key={entry.id} value={entry.id}><AccordionTrigger className="gap-4 break-words text-left text-base">{entry.question}</AccordionTrigger><AccordionContent className="whitespace-pre-line break-words leading-relaxed text-muted-foreground">{entry.answer}</AccordionContent></AccordionItem>)}</Accordion></div></section>;
}