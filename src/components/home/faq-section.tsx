import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQS = [
  {
    q: "How do I get a fare quote and confirm a cab or tour bus?",
    a: "Submit the quick enquiry form on this page, call 7090992311, or message us on WhatsApp with your pickup point, destination, travel dates, and passenger count. Kiran shares a clear, itemized quote directly and confirms your vehicle and driver details manually.",
  },
  {
    q: "Where in Bengaluru do you pick up from?",
    a: "We are based in Huskur, Dasanapura (Bengaluru North) and provide doorstep pickups across Bengaluru—including Tumkur Road, Nelamangala, Peenya, Yeshwantpur, Malleswaram, Whitefield, Electronic City, and Kempegowda International Airport (BLR).",
  },
  {
    q: "Do you require online advance payment on the website?",
    a: "No online payment gateway is used on the website. All quotes, itinerary customizations, and confirmations are handled directly via call or WhatsApp so there are no automated surprises.",
  },
  {
    q: "Can we customize multi-day family or temple pilgrimage itineraries?",
    a: "Yes. Whether you want to combine Belur–Halebidu with Chikmagalur, visit Coorg with Dubare & Talacauvery, or plan a senior-citizen friendly Tirupati or coastal Karnataka yatra, we help structure timings and stops around your family.",
  },
  {
    q: "What vehicles are available for families and larger groups?",
    a: "Our confirmed flagship fleet includes well-maintained White and Grey Toyota Innova Crysta MUVs with roof luggage carriers. For larger family groups, corporate outings, or weddings, please enquire directly so we can arrange suitable Tempo Travellers or buses.",
  },
  {
    q: "Are highway tolls, parking, and state permits explained upfront?",
    a: "Yes. When we share your trip quote, we clearly specify what is covered and how tolls, parking, interstate permits (for Tamil Nadu, Kerala, or Andhra Pradesh), and driver allowance apply.",
  },
];

export function FaqSection() {
  return (
    <Accordion type="single" collapsible className="w-full rounded-2xl border border-border bg-card px-5 sm:px-7">
      {FAQS.map((item, idx) => (
        <AccordionItem key={idx} value={`faq-${idx}`}>
          <AccordionTrigger>{item.q}</AccordionTrigger>
          <AccordionContent>{item.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
