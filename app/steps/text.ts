export const LANGUAGES = [
  { id: "en", native: "English", dir: "ltr" },
  { id: "cy", native: "Cymraeg", dir: "ltr" },
  { id: "pl", native: "Polski", dir: "ltr" },
  { id: "es", native: "Español", dir: "ltr" },
] as const;

export type LanguageId = (typeof LANGUAGES)[number]["id"];

/** English is required. Any other language falls back to English until it is translated. */
export type Copy = { en: string } & Partial<Record<Exclude<LanguageId, "en">, string>>;

export function say(en: string, cy: string, pl: string, es: string): Copy {
  return { en, cy, pl, es };
}

export function copy(text: Copy, language: LanguageId): string {
  return text[language] ?? text.en;
}

export function languageDir(language: LanguageId): "ltr" | "rtl" {
  return LANGUAGES.find((item) => item.id === language)?.dir ?? "ltr";
}

export function isLanguageId(value: string): value is LanguageId {
  return LANGUAGES.some((item) => item.id === value);
}

/** Lower-case, strip accents, and turn punctuation into spaces so matching stays simple. */
export function normalise(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function hasTerm(message: string, phrase: string): boolean {
  const haystack = normalise(message);
  const needle = normalise(phrase);
  if (!haystack || !needle) return false;
  if (` ${haystack} `.includes(` ${needle} `)) return true;
  if (needle.includes(" ") || needle.length < 4) return false;
  return haystack.split(" ").some((word) => word.startsWith(needle) && word.length <= needle.length + 4);
}

export const prompts = {
  website: say(
    "How do I use this website?",
    "Sut ydw i'n defnyddio'r wefan hon?",
    "Jak korzystać z tej strony?",
    "¿Cómo uso este sitio?",
  ),
  start: say(
    "Where should I start?",
    "Ble dylwn i ddechrau?",
    "Od czego zacząć?",
    "¿Por dónde empiezo?",
  ),
  scenario: say(
    "What is a scenario?",
    "Beth yw senario?",
    "Czym jest scenariusz?",
    "¿Qué es un escenario?",
  ),
  bank: say(
    "How do I use Westford Bank?",
    "Sut ydw i'n defnyddio Westford Bank?",
    "Jak korzystać z Westford Bank?",
    "¿Cómo uso Westford Bank?",
  ),
  email: say(
    "How do I practise sending an email?",
    "Sut ydw i'n ymarfer anfon e-bost?",
    "Jak poćwiczyć wysyłanie e-maila?",
    "¿Cómo practico enviar un correo?",
  ),
  difference: say(
    "What is the difference between a course and a game?",
    "Beth yw'r gwahaniaeth rhwng cwrs a gêm?",
    "Jaka jest różnica między kursem a grą?",
    "¿Qué diferencia hay entre un curso y un juego?",
  ),
  newStart: say(
    "I am new to computers. Where should I start?",
    "Rwy'n newydd i gyfrifiaduron. Ble dylwn i ddechrau?",
    "Jestem nowy w komputerach. Od czego zacząć?",
    "Soy nuevo con los ordenadores. ¿Por dónde empiezo?",
  ),
  practiseEmail: say(
    "I want to practise email.",
    "Dw i eisiau ymarfer e-bost.",
    "Chcę poćwiczyć e-mail.",
    "Quiero practicar el correo.",
  ),
  neverBank: say(
    "I have never used online banking.",
    "Dydw i erioed wedi defnyddio bancio ar-lein.",
    "Nigdy nie korzystałem z bankowości internetowej.",
    "Nunca he usado la banca en línea.",
  ),
};

export const ui = {
  openLabel: say(
    "Steps, your learning companion. Open chat.",
    "Steps, eich cydymaith dysgu. Agor y sgwrs.",
    "Steps, twój towarzysz nauki. Otwórz rozmowę.",
    "Steps, tu compañero de aprendizaje. Abrir el chat.",
  ),
  closeLabel: say("Close", "Cau", "Zamknij", "Cerrar"),
  hideLabel: say("Hide", "Cuddio", "Ukryj", "Ocultar"),
  showLabel: say("Show Steps", "Dangos Steps", "Pokaż Steps", "Mostrar Steps"),
  sendLabel: say("Send", "Anfon", "Wyślij", "Enviar"),
  placeholder: say(
    "Ask Steps a question",
    "Gofynnwch gwestiwn i Steps",
    "Zadaj Steps pytanie",
    "Pregunta a Steps",
  ),
  languageLabel: say("Language", "Iaith", "Język", "Idioma"),
  title: say("Steps", "Steps", "Steps", "Steps"),
  role: say(
    "Learning companion",
    "Cydymaith dysgu",
    "Towarzysz nauki",
    "Compañero de aprendizaje",
  ),
  bubble: say(
    "Hello, I'm Steps. Need a hand?",
    "Helo, Steps ydw i. Oes angen help?",
    "Cześć, jestem Steps. Pomóc?",
    "Hola, soy Steps. ¿Te ayudo?",
  ),
  dismissBubble: say(
    "Dismiss greeting",
    "Cau'r cyfarchiad",
    "Zamknij powitanie",
    "Cerrar el saludo",
  ),
  privacyNote: say(
    "Please don't type passwords or real bank details.",
    "Peidiwch â theipio cyfrineiriau nac manylion banc go iawn.",
    "Nie wpisuj haseł ani prawdziwych danych bankowych.",
    "No escribas contraseñas ni datos bancarios reales.",
  ),
  hiddenSecret: say(
    "Private details hidden",
    "Manylion preifat wedi'u cuddio",
    "Ukryto dane prywatne",
    "Datos privados ocultos",
  ),
  you: say("You", "Chi", "Ty", "Tú"),
  stepsSaid: say("Steps", "Steps", "Steps", "Steps"),
  welcome: say(
    "Hello, I'm Steps. I can help you find your way around ComputerSteps. Ask me what this website offers, where to start, or what to try next. The Westford websites are pretend. No real money is involved.",
    "Helo, Steps ydw i. Gallaf eich helpu i ddod o hyd i'ch ffordd o gwmpas ComputerSteps. Gofynnwch beth mae'r wefan yn ei gynnig, ble i ddechrau, neu beth i roi cynnig arno nesaf. Gwefannau ffug yw Westford. Does dim arian go iawn.",
    "Cześć, jestem Steps. Mogę pomóc Ci znaleźć drogę po ComputerSteps. Zapytaj, co oferuje ta strona, od czego zacząć albo co wypróbować dalej. Strony Westford są do ćwiczeń. Nie ma prawdziwych pieniędzy.",
    "Hola, soy Steps. Puedo ayudarte a encontrar el camino en ComputerSteps. Pregúntame qué ofrece este sitio, por dónde empezar o qué probar después. Los sitios de Westford son de práctica. No hay dinero real.",
  ),
  thanks: say(
    "You are welcome. Ask me anything about ComputerSteps, even if it feels like a basic question.",
    "Croeso. Gofynnwch unrhyw beth am ComputerSteps, hyd yn oed os yw'n teimlo fel cwestiwn syml.",
    "Nie ma za co. Pytaj o ComputerSteps o wszystko, nawet o bardzo proste rzeczy.",
    "De nada. Pregúntame lo que quieras sobre ComputerSteps, aunque parezca una pregunta muy básica.",
  ),
  privacy: say(
    "Please don't tell me passwords, card numbers, or other private details. I don't need them, and I won't ask. ComputerSteps uses pretend websites. Never type a real password or a real bank card here.",
    "Peidiwch â dweud cyfrineiriau, rhifau cardiau, na manylion preifat wrthyf. Does dim angen nhw arnaf, ac ni fyddaf yn gofyn. Mae ComputerSteps yn defnyddio gwefannau ffug. Peidiwch byth â theipio cyfrinair go iawn na cherdyn banc go iawn yma.",
    "Nie podawaj mi haseł, numerów kart ani innych prywatnych danych. Nie potrzebuję ich i nie będę o nie prosić. ComputerSteps używa stron do ćwiczeń. Nigdy nie wpisuj tu prawdziwego hasła ani prawdziwej karty.",
    "No me cuentes contraseñas, números de tarjeta ni otros datos privados. No los necesito y no los pediré. ComputerSteps usa sitios de práctica. Nunca escribas aquí una contraseña real ni una tarjeta real.",
  ),
  fallback: say(
    "I'm not sure about that yet. I can help with ComputerSteps: how the website works, courses, games, and the pretend Westford websites. Try one of these, or tell me what you would like to learn.",
    "Dydw i ddim yn siŵr am hynny eto. Gallaf helpu gyda ComputerSteps: sut mae'r wefan yn gweithio, cyrsiau, gemau, a gwefannau ffug Westford. Rhowch gynnig ar un o'r rhain, neu dywedwch wrthyf beth hoffech ei ddysgu.",
    "Jeszcze nie umiem na to odpowiedzieć. Mogę pomóc z ComputerSteps: jak działa strona, kursy, gry i ćwiczeniowe strony Westford. Wybierz jedno z pytań albo powiedz, czego chcesz się nauczyć.",
    "Todavía no sé responder a eso. Puedo ayudar con ComputerSteps: cómo funciona el sitio, los cursos, los juegos y los sitios de práctica de Westford. Prueba una de estas preguntas o dime qué te gustaría aprender.",
  ),
  clarify: say(
    "I can suggest a path if you tell me a little more. Are you new to computers, or do you want to practise something such as email, shopping, or banking?",
    "Gallaf awgrymu llwybr os dywedwch ychydig mwy wrthyf. Ydych chi'n newydd i gyfrifiaduron, neu ydych chi eisiau ymarfer rhywbeth fel e-bost, siopa, neu fancio?",
    "Mogę zaproponować ścieżkę, jeśli powiesz mi trochę więcej. Jesteś nowy w komputerach, czy chcesz poćwiczyć coś takiego jak e-mail, zakupy albo bank?",
    "Puedo sugerirte un camino si me cuentas un poco más. ¿Eres nuevo con los ordenadores o quieres practicar algo como el correo, las compras o el banco?",
  ),
  languageSet: say(
    "I will use this language from now on. You can change it again whenever you like.",
    "Byddaf yn defnyddio'r iaith hon o hyn ymlaen. Gallwch ei newid eto pryd bynnag y dymunwch.",
    "Od teraz będę używać tego języka. Możesz go zmienić, kiedy chcesz.",
    "Usaré este idioma a partir de ahora. Puedes cambiarlo cuando quieras.",
  ),
};
