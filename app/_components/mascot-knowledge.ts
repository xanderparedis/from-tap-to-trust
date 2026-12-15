import { waterFaq } from "../_data/water-faq";
import { findWaterCompany, waterProviders } from "../mijn-water/water-companies";
import { conversationAnswer } from "./mascot-conversation";

export type GuideAnswer = {
  topic: string;
  text: string;
  links: { href: string; label: string }[];
  suggestions: string[];
};

const guides: Record<string, GuideAnswer & { keywords: string }> = {
  origin: {
    topic: "origin", keywords: "source origin come comes supplier supply company herkomst vandaan bron waterbedrijf leverancier postcode buurt",
    text: "Use the water source search to find your water company by neighbourhood or postcode. You can then follow the regional journey from source, through treatment and distribution, to your tap.",
    links: [{ href: "/mijn-water", label: "Find my water company" }],
    suggestions: ["Where does Antwerp’s water come from?", "Where can I refill my bottle?"],
  },
  map: {
    topic: "map", keywords: "map kaart refill filling fill bottle thirsty nearby closest fountain fountains tappunt tappunten kraantje dorst drinkbus bijvullen locaties onderweg",
    text: "The map shows public refill points in Antwerp. Search by neighbourhood, street or postcode, or filter by district. Select a point to get directions. Restaurants and bars have their own tab; no participating venues have been confirmed yet.",
    links: [{ href: "/kaart", label: "Open the refill map" }],
    suggestions: ["There is no public tap near me", "Can you find the nearest tap automatically?"],
  },
  request: {
    topic: "request", keywords: "request suggest suggestion submit submitted aanvraag aanvragen ingediend missing ontbreekt neighbourhood neighborhood",
    text: "Below the map, you’ll find “No public tap near you?”. Enter a street and house number, postcode and municipality, then choose “Preview a tap request”. This displays a preview, but does not send or save your address or arrange a new tap.",
    links: [{ href: "/kaart#refill-request-title", label: "Suggest a refill location" }],
    suggestions: ["Is my request actually sent?", "Where are the existing refill points?"],
  },
  tests: {
    topic: "tests", keywords: "test tests testing results result uitslag uitslagen testen thuistest zelfcheck resultaten meting proef proeven",
    text: "My tests has two options after signing in: a chlorine test and a five-question lead self-check. For chlorine, first describe untreated water, then prepare the kit and take two photos. The lead self-check gives an indication, not a measurement of lead in your water.",
    links: [{ href: "/testresultaten#chloor", label: "Explore a chlorine example" }, { href: "/testresultaten#lood", label: "Start the lead self-check" }],
    suggestions: ["How does the chlorine example work?", "How do I check for lead pipes?"],
  },
  chlorine: {
    topic: "chlorine", keywords: "chlorine chloor dpd cuvette cuvet measurement demo free total combined vrij totaal gebonden",
    text: "Sign in and enter your kit code. First answer the taste, smell and drinking-habit questions using untreated tap water. Then prepare the kit and start the five-minute timer when you collect the sample. Follow DPD1 for PHOTO 1 and DPD3 for PHOTO 2. More info is available at every step. Answers remain when you go back. At the end, scroll to your free, total and combined chlorine results and the comparison with the reference.",
    links: [{ href: "/testresultaten/start", label: "Open the chlorine test" }],
    suggestions: ["Why is chlorine added?", "Does a chlorine smell mean there is too much chlorine?"],
  },
  lead: {
    topic: "lead", keywords: "lead lood loden pipes leiding leidingen selfcheck tenant landlord owner huurder verhuurder eigenaar professional professioneel",
    text: "The lead self-check asks five questions about your home’s age, pipe replacement, previous findings, whether you rent or own, and your household. It shows an indication score and follow-up urgency. Depending on your answers, you can prepare a message to your landlord or a request for a professional test. You send those drafts yourself; the website does not arrange an appointment.",
    links: [{ href: "/testresultaten#lood", label: "Start the lead self-check" }, { href: "/contact#water-test", label: "Find your water company" }],
    suggestions: ["Can I book a professional test here?", "Where can I find the sources?"],
  },
  shop: {
    topic: "shop", keywords: "shop webshop buy order bottle price cost bestellen kopen drinkfles prijs kost delivery shipping verzenden levering",
    text: "The shop has the Dopper x Tap Bottle (€30), a separate cap (€8.50), Water Drops (€9.50), Tap Self-Test (€10), and The Combo Package (€50) with the bottle including its cap, Water Drops and a self-test. You can build a shopping bag and preview checkout; sales are not open yet. Your bag and reviews stay in this browser.",
    links: [{ href: "/webshop", label: "Explore the collection" }], suggestions: ["Where can I refill my bottle?"],
  },
  tips: {
    topic: "tips", keywords: "grandmother grandma grandmothers oma grootmoeder tips tricks karaf lemon citroen chilled",
    text: "Grandmother’s tips has a page of its own: try chilled drinking water, briefly rest a clean open jug in the fridge for a mild chlorine smell, or add a few drops of lemon. These explore taste and do not make unsafe water safe.",
    links: [{ href: "/grandmothers-tips", label: "Grandmother’s tips" }], suggestions: ["How can I test my water?"],
  },
  project: {
    topic: "project", keywords: "mission project website site platform purpose research citizen science onderzoek doel burgeronderzoek about newsletter nieuwsbrief news updates trust what do jullie",
    text: "Trust your tap brings people and researchers together through citizen science, using a shared method. This project aims to explore chlorine readings alongside taste and smell experiences. The self-test starts after signing in. Your experience of untreated water is assessed before adding reagents. Research participation is a separate choice; an account does not enrol you. The home page explains participation and shares project updates.",
    links: [{ href: "/#citizen-science", label: "How participation works" }, { href: "/#nieuwsbrief", label: "Read the newsletter" }],
    suggestions: ["How can I test my water?", "Where can I find the sources?"],
  },
  sources: {
    topic: "sources", keywords: "sources source references evidence bronnen bronvermelding betrouwbare informatie betrouwbare informatie",
    text: "The Sources page lists the references behind the website’s information about water sources, quality, pipes, tests and refill points. It also identifies the project report behind the survey and street-interview summary.",
    links: [{ href: "/bronnen", label: "Read the sources" }], suggestions: ["Is tap water safe to drink?"],
  },
  contact: {
    topic: "contact", keywords: "contact touch reach help support problem issue report complaint broken dirty defect vuil probleem problemen klacht melden hulp team",
    text: "The Contact page points you to your water company for issues at home and to the City of Antwerp for a broken or dirty public fountain. The project team’s direct contact channel will be available when the pilot starts.",
    links: [{ href: "/contact", label: "Find the right contact" }, { href: "/waterproblemen", label: "Explore water issues" }],
    suggestions: ["My water tastes different", "There is no public tap near me"],
  },
};

const aliases: Record<string, string> = {
  veilig: "safe", veiligheid: "safe", drinkbaar: "safe", drinken: "drink", smaak: "taste", smaakt: "taste", smaken: "taste",
  ruikt: "smell", geur: "smell", chloorgeur: "chlorine smell", chloor: "chlorine", kalk: "limescale",
  hardheid: "hardness", filter: "filter", filters: "filter", gefilterd: "filtered", koken: "boiling",
  kook: "boiling", flessenwater: "bottled", gezonder: "healthier", gezond: "healthy", ongezond: "unhealthy",
  bacterien: "bacteria", bacteriën: "bacteria", medicatie: "medicines", medicijnen: "medicines",
  hormonen: "hormones", riolering: "sewers", factuur: "bill", rekening: "bill", dood: "dead",
  leidingen: "pipes", leiding: "pipes", lood: "lead", loden: "lead", loodzelfcheck: "lead", chloorproef: "chlorine", stoffen: "substances", gevaar: "danger",
};
const stopWords = new Set("a an the i my me you your our we it its is are am be been do does can could would will how what why where when which who and or to of in on at for from about with this that these those water tap kraanwater drinkwater de het een ik mijn mij je jouw ons wij zijn is kan kun hoe wat waarom waar wanneer welke wie en of van op in voor over met dit dat er dan om te please tell explain uitleg uitleggen".split(" "));
const normalise = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function words(text: string) {
  const tokens = normalise(text).match(/[a-z0-9]+/g) ?? [];
  return [...new Set(tokens.flatMap(token => aliases[token]?.split(" ") ?? [token]).filter(token => !stopWords.has(token)))];
}

const faqEntries = waterFaq.flatMap(theme => theme.questions.map(([question, answer]) => ({
  question, answer, href: `/veelgestelde-vragen#${theme.id}`, tokens: words(question),
})));

export function answerWebsiteQuestion(question: string, pathname = "/", previousAnswer?: GuideAnswer): GuideAnswer {
  const text = normalise(question.trim().slice(0, 500));
  const query = words(text);
  const reply = (topic: string) => guides[topic];
  const conversation = conversationAnswer(question.trim().slice(0, 500));
  if (conversation) return conversation;
  if (!text) return {
    topic: "welcome", text: "Hi, I’m your water guide. What would you like to know?",
    links: [], suggestions: ["How can I test my water?", "Where can I refill my bottle?", "Where does my water come from?"],
  };
  if (/nearest|closest|dichtst|automati|gps|geolocation|my location|mijn locatie/.test(text)) return {
    ...reply("map"), text: "The map currently searches by neighbourhood, street, postcode or district. It does not automatically use your GPS location or calculate the nearest point. Enter your area, choose a point on the map, and open directions.",
  };
  if (/\b(no|not|missing|without|geen|ontbreekt)\b.{0,45}\b(tap|fountain|refill|tappunt|kraan|kraantje)\b|\b(request|aanvraag|ingediend|aangevraagd)\b/.test(text)) return reply("request");
  if (/\b(book|booking|appointment|afspraak|boeken)\b/.test(text)) return reply("lead");
  if (/\b(safe|veilig|drinkbaar)\b/.test(text) && /right now|my (home|house|tap|water)|mijn (huis|woning|water)|op dit moment/.test(text)) return {
    topic: "contact", text: "I can explain the website’s information, but I can’t assess the safety of water from your own tap. Check your water company’s local information and use the Contact page for a concern about your home. A chlorine self-test alone cannot establish overall drinking-water safety.",
    links: [{ href: "/contact#water-test", label: "Contact your water company" }, { href: "/veelgestelde-vragen#veiligheid", label: "Read about safety and quality" }], suggestions: ["How can I test my water?"],
  };
  if (/\b(here|this page|hier|deze pagina)\b/.test(text) && /\b(do|find|help|kan|vind|hulp)\b/.test(text)) {
    const topic = ({ "/kaart": "map", "/testresultaten": "tests", "/mijn-water": "origin", "/webshop": "shop", "/bronnen": "sources", "/contact": "contact" } as Record<string, string>)[pathname];
    if (topic) return reply(topic);
  }
  if (previousAnswer && /^(and |en |what about |hoe zit het met |where (can|do) i find (it|that)|waar (vind|staat)|tell me more|meer uitleg)/.test(text) && query.length < 3) return previousAnswer;

  const faq = faqEntries.map(entry => {
    const hits = entry.tokens.filter(token => query.includes(token));
    const score = hits.reduce((total, token) => total + Math.log(1 + faqEntries.length / (1 + faqEntries.filter(other => other.tokens.includes(token)).length)), 0);
    return { ...entry, score, hits: hits.length };
  }).sort((a, b) => b.score - a.score)[0];
  const actionQuestion = /\b(demo|test|testing|check|zelfcheck|book|start|find|open|page|pagina|hoe werkt|how.*work)\b/.test(text);
  const originQuestion = /\b(come|comes|vandaan|herkomst|supplier|waterbedrijf|origin)\b/.test(text) && !/sewer|riool/.test(text);
  if (faq && faq.hits > 0 && (faq.score >= 3 || query.length === 1) && !actionQuestion && !originQuestion) return {
    topic: "faq", text: faq.answer,
    links: [{ href: faq.href, label: faq.question }], suggestions: ["Where can I find the sources?", "How can I test my water?"],
  };

  const scored = Object.values(guides).map(guide => ({ guide, score: words(guide.keywords).filter(token => query.includes(token)).length +
    (guide.topic === "origin" && originQuestion ? 5 : 0) +
    (guide.topic === "lead" && query.includes("lead") ? 2 : 0) + (guide.topic === "chlorine" && query.includes("chlorine") ? 2 : 0) })).sort((a, b) => b.score - a.score);
  const best = scored[0];
  if (best?.score) {
    if (best.guide.topic === "origin") {
      const company = findWaterCompany(text) ?? text.split(/[^a-z0-9-]+/).map(token => findWaterCompany(token)).find(Boolean);
      if (company) return {
        ...reply("origin"),
        text: `${company.name} (${company.postcode}): ${company.providers.map(id => waterProviders[id].name).join(" / ")}. ${company.providers.length > 1 ? "Several suppliers serve this area; check your street with the companies listed on the water source page." : company.providers[0] === "pidpa" ? "Pidpa mainly produces drinking water from groundwater." : company.providers[0] === "water-link" ? "The regional water journey explains how the Meuse feeds the Albert Canal and Nete Canal, with intake at Oelegem and Walem." : "Your water can come from groundwater, springs or surface water, depending on the local network."} The exact supply to your address should be confirmed with your water company.`,
      };
    }
    return best.guide;
  }
  if (faq && faq.score >= 2.5) return { topic: "faq", text: faq.answer, links: [{ href: faq.href, label: faq.question }], suggestions: ["Where can I find the sources?"] };
  return {
    topic: "unknown", text: /\b(hoe|wat|waar|wie|ik|je|een|het)\b/.test(text)
      ? "Daar heb ik niet meteen een goed antwoord op. Wat zou je precies willen weten?"
      : "I’m not sure about that one. What would you like to find out?",
    links: [],
    suggestions: [],
  };
}
