import type { GuideAnswer } from "./mascot-knowledge";

/** Small arithmetic grammar, never JavaScript evaluation. */
function calculate(expression: string): number {
  if (expression.length > 140) throw new Error("size");
  const tokens = expression.match(/\d+(?:\.\d+)?|\.\d+|[()+\-*/%]/g) ?? [];
  if (!tokens.length || tokens.length > 100 || tokens.join("") !== expression.replace(/\s/g, "")) throw new Error("syntax");
  let index = 0;
  function factor(depth: number): number {
    if (depth > 20) throw new Error("size");
    const token = tokens[index++];
    let value: number;
    if (token === "+" || token === "-") value = (token === "-" ? -1 : 1) * factor(depth + 1);
    else if (token === "(") {
      value = sum(depth + 1);
      if (tokens[index++] !== ")") throw new Error("syntax");
    } else {
      if (!token || !/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(token)) throw new Error("syntax");
      value = Number(token);
    }
    if (tokens[index] === "%") { index++; value /= 100; }
    return value;
  }
  function product(depth: number): number {
    let value = factor(depth);
    while (tokens[index] === "*" || tokens[index] === "/") {
      const operator = tokens[index++];
      const right = factor(depth);
      if (operator === "/" && right === 0) throw new Error("zero");
      value = operator === "*" ? value * right : value / right;
    }
    return value;
  }
  function sum(depth: number): number {
    let value = product(depth);
    while (tokens[index] === "+" || tokens[index] === "-") {
      const operator = tokens[index++];
      const right = product(depth);
      value = operator === "+" ? value + right : value - right;
    }
    return value;
  }
  const result = sum(0);
  if (index !== tokens.length) throw new Error("syntax");
  if (!Number.isFinite(result) || Math.abs(result) > 1e12) throw new Error("size");
  return result;
}

export function conversationAnswer(question: string): GuideAnswer | null {
  const text = question.toLowerCase().trim().replace(/[?!]+$/, "").replace(/\.$/, "").trim();
  const dutch = /\b(hoe|hoeveel|wat|hallo|hoi|bedankt|dank|je|jij|bereken|reken|grap|grapje|gaat|ik)\b/.test(text);
  const reply = (en: string, nl: string, topic = "conversation"): GuideAnswer => ({
    topic, text: dutch ? nl : en, links: [], suggestions: [],
  });
  const expression = text.replace(/^(?:how much is|what is|what's|calculate|compute|solve|hoeveel is|wat is|bereken|reken uit)\s+/, "")
    .replace(/\b(?:multiplied by|times|maal|keer)\b/g, "*").replace(/\b(?:divided by|gedeeld door)\b/g, "/")
    .replace(/\bplus\b/g, "+").replace(/\b(?:minus|min)\b/g, "-")
    .replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/,/g, ".").replace(/=\s*$/, "").trim();
  if (/^[\d\s.()+\-*/%]+$/.test(expression) && /\d/.test(expression) && /[+\-*/%]/.test(expression)) {
    try {
      const value = calculate(expression);
      const rounded = Number(value.toPrecision(12));
      const approximate = Math.abs(value - rounded) > Number.EPSILON * Math.max(1, Math.abs(value));
      const result = new Intl.NumberFormat(dutch ? "nl-BE" : "en-GB", { maximumSignificantDigits: 12 }).format(rounded);
      const readable = expression.replace(/\*/g, "×").replace(/\//g, "÷");
      return reply(`${readable} ${approximate ? "≈" : "="} ${result}.`, `${readable} ${approximate ? "≈" : "="} ${result}.`, "math");
    } catch (error) {
      if (error instanceof Error && error.message === "zero") return reply("Dividing by zero has no defined answer. Try a different divisor?", "Delen door nul heeft geen bepaalde uitkomst. Probeer je een andere deler?", "math");
      return reply("Let’s keep it to a small sum with numbers, brackets and +, −, × or ÷. For example: (2 + 3) × 4.", "Laten we een kleine som proberen met getallen, haakjes en +, −, × of ÷. Bijvoorbeeld: (2 + 3) × 4.", "math");
    }
  }
  if (/^(hi|hello|hey|hallo|hoi|good morning|good evening|goedemorgen|goedenavond)[!. ]*$/.test(text)) return reply(
    "Hey! What’s on your mind?",
    "Hoi! Waar kan ik je mee helpen?",
  );
  if (/^(thanks|thank you|thank you so much|thx|bedankt|dank je|dankjewel|dank je wel|merci)[!. ]*$/.test(text)) return reply(
    "You’re welcome. That’s what a little water guide is for!", "Graag gedaan. Daar is een klein watergidsje voor!",
  );
  if (/^(how are you|how's it going|hoe gaat het(?: met je)?|alles goed)[!. ]*$/.test(text)) return reply(
    "Going with the flow! What’s on your mind today?", "Ik ga lekker met de stroom mee! Waar kan ik je mee helpen?",
  );
  if (/who are you|what(?:'s| is) your name|wie ben je|hoe heet je/.test(text)) return reply(
    "I’m your water guide. I’m here to help you find your way around and make sense of the water information. What would you like to know?",
    "Ik ben je watergids. Ik help je de weg te vinden en de waterinformatie te begrijpen. Wat wil je weten?",
  );
  if (/what can you do|what can i ask|wat kan (ik|jij|je)|are you (an? )?ai|ben je (een )?ai/.test(text)) return reply(
    "I’m here to help with your questions. I work locally with this site’s information and built-in replies, so I won’t always have an answer. What would you like to know?",
    "Ik help je graag met je vragen. Ik werk lokaal met de informatie op deze site en ingebouwde antwoorden, dus ik weet niet alles. Wat wil je weten?",
  );
  if (/^(?:can you help(?: me)?|could you help(?: me)?|help me|kun je (?:mij |me )?helpen|kan je (?:mij |me )?helpen|help me even)$/.test(text)) return reply(
    "Of course. What would you like a hand with?", "Natuurlijk. Waar loop je tegenaan?",
  );
  if (/^(?:i (?:don'?t|do not) understand|that'?s confusing|ik (?:snap|begrijp) (?:het|dat) niet|dat is onduidelijk)$/.test(text)) return reply(
    "Which part is unclear? Tell me where you got stuck and we’ll take it from there.", "Welk stukje is onduidelijk? Zeg even waar je vastloopt, dan kijken we er samen naar.",
  );
  if (/tell me a joke|make me laugh|vertel.*grap|grapje|ik verveel me|i(?:'m| am) bored/.test(text)) return reply(
    "Why is a water guide so relaxed? It just goes with the flow.", "Waarom is een watergids zo ontspannen? Die gaat gewoon met de stroom mee.",
  );
  if (/^(?:ha){2,}[!. ]*$/.test(text)) return reply("A little splash of humour never hurts!", "Een plonsje humor kan nooit kwaad!");
  if (/^([a-z])\1{3,29}$/.test(text)) return reply(
    "That’s quite a splash of letters. Did you mean to ask me something?", "Dat is een flinke plons letters. Wilde je me iets vragen?",
  );
  if (/^(bye|goodbye|see you|doei|tot ziens|tot later)[!. ]*$/.test(text)) return reply(
    "See you at the next refill!", "Tot bij de volgende refill!",
  );
  return null;
}
