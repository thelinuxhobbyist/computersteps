import { activity, linksFor } from "./activities";
import { placeFor } from "./places";
import type { StepsContext, StepsReply, StepsStep } from "./types";
import { copy, hasTerm, normalise, prompts, say, type Copy, type LanguageId } from "./text";

/**
 * Recommendation rules. Add a goal by listing the words a learner might use
 * and the activities that should follow. The widget does not need to change.
 */

type Goal =
  | "mouse"
  | "keyboard"
  | "internet"
  | "email"
  | "shopping"
  | "banking"
  | "bills"
  | "forms"
  | "jobs"
  | "travel"
  | "phone"
  | "parcels"
  | "health";

type StepSpec = { id: string; note: Copy };

const GOAL_PHRASES: { goal: Goal; phrases: string[] }[] = [
  { goal: "mouse", phrases: ["mouse", "balloon", "dragging", "drag and drop", "double click", "clicking", "llygoden", "mysz", "raton", "globos"] },
  { goal: "keyboard", phrases: ["keyboard", "typing", "klawiatur", "teclado", "bysellfwrdd"] },
  { goal: "internet", phrases: ["browse the internet", "browsing", "internet", "przegladark", "navegar"] },
  { goal: "email", phrases: ["email", "e-mail", "e-bost", "inbox", "correo", "poczt"] },
  { goal: "shopping", phrases: ["shopping", "westford foods", "shop online", "zakup", "compras", "siopa"] },
  { goal: "banking", phrases: ["bank", "banking", "bancio", "bankowosci", "banco", "banca", "balance", "transaction"] },
  { goal: "bills", phrases: ["pay a bill", "paying a bill", "electricity", "energy bill", "westford energy"] },
  { goal: "forms", phrases: ["online form", "fill in a form", "council tax", "westford council", "ffurflen", "formularz", "formulario"] },
  { goal: "jobs", phrases: ["westford jobs", "job application", "apply for a job", "a job", "jobs", "swydd", "praca", "empleo"] },
  { goal: "travel", phrases: ["westford travel", "book a flight", "flights", "hotel", "podroz", "viaje"] },
  { goal: "phone", phrases: ["westford mobile", "mobile phone", "data allowance", "phone bill"] },
  { goal: "parcels", phrases: ["parcel", "tracking", "courier", "westford deliveries", "paczka", "paquete"] },
  { goal: "health", phrases: ["westford surgery", "gp surgery", "prescription", "doctor", "meddygfa"] },
];

const LIFE: Goal[] = ["email", "shopping", "banking", "bills", "forms"];

const STRONG_PLAN = [
  "what should",
  "what next",
  "whats next",
  "what do i do",
  "where should i start",
  "where do i start",
  "ble dylwn i ddechrau",
  "od czego zaczac",
  "por donde empiezo",
  "recommend",
  "learning plan",
  "never used",
  "never really",
  "have never",
  "more confident",
  "getting better",
  "completed",
  "one hour",
  "one-hour",
  "lesson for",
  "lesson plan",
  "create a lesson",
  "want to practise",
  "want to practice",
  "eisiau ymarfer",
  "quiero practicar",
  "chce pocwiczyc",
  "erioed",
  "nigdy",
  "nunca",
  "id like",
  "i would like",
];

const FACT_CUES = [
  "what is",
  "whats a",
  "what are",
  "how do i",
  "how does",
  "how can i",
  "tell me about",
  "explain",
  "difference",
  "beth yw",
  "sut ydw i",
  "czym jest",
  "jak korzystac",
  "jak pocwiczyc",
  "que es",
  "como uso",
  "como practico",
  "jaka jest roznica",
];

const signedInNote = say(
  "You are signed in on this device, so your practice can continue on the other Westford websites.",
  "Rydych chi wedi mewngofnodi ar y ddyfais hon, felly gall eich ymarfer barhau ar wefannau Westford eraill.",
  "Jesteś zalogowany na tym urządzeniu, więc ćwiczenie może być kontynuowane na innych stronach Westford.",
  "Has iniciado sesión en este dispositivo, así que la práctica puede seguir en los otros sitios de Westford.",
);

const follow = [prompts.scenario, prompts.bank, prompts.website];

function hasAny(message: string, phrases: string[]): boolean {
  return phrases.some((phrase) => hasTerm(message, phrase));
}

function goalsIn(text: string): Goal[] {
  const found: Goal[] = [];
  for (const item of GOAL_PHRASES) {
    if (item.phrases.some((phrase) => hasTerm(text, phrase))) found.push(item.goal);
  }
  return found;
}

function aims(message: string): { strengths: Goal[]; gaps: Goal[] } {
  const text = normalise(message);
  const parts = text.split(/\b(?:but|however|ond|pero|ale)\b/);
  if (parts.length >= 2) {
    return { strengths: goalsIn(parts[0]), gaps: goalsIn(parts.slice(1).join(" ")) };
  }
  const goals = goalsIn(text);
  const gapCue = hasAny(text, [
    "never",
    "havent",
    "have not",
    "not used",
    "want to learn",
    "want to practise",
    "want to practice",
    "eisiau ymarfer",
    "quiero practicar",
    "chce pocwiczyc",
    "erioed",
    "nigdy",
    "nunca",
    "new to",
  ]);
  const haveCue = hasAny(text, ["i know", "i can", "comfortable", "reasonably", "getting better", "already", "completed"]);
  if (haveCue && !gapCue) return { strengths: goals, gaps: [] };
  return { strengths: [], gaps: goals };
}

function wantsLesson(message: string): boolean {
  return hasAny(message, ["one hour", "one-hour", "lesson for", "lesson plan", "create a lesson", "una hora", "awr o hyd"]);
}

function wantsBeginner(message: string): boolean {
  return hasAny(message, [
    "where should i start",
    "where do i start",
    "ble dylwn i ddechrau",
    "od czego zaczac",
    "por donde empiezo",
    "new to computer",
    "brand new",
    "first time",
    "jestem nowy",
    "soy nuevo",
    "newydd i gyfrifiaduron",
  ]);
}

function wantsConfidence(message: string): boolean {
  return hasAny(message, ["more confident", "become more", "recommend"]);
}

export function isPlanRequest(message: string): boolean {
  if (wantsLesson(message)) return true;
  const strong = hasAny(message, STRONG_PLAN);
  if (!strong) return false;
  if (hasAny(message, FACT_CUES) && !wantsLesson(message) && !hasAny(message, ["what should", "what next", "where should i start", "where do i start", "recommend", "never", "lesson", "confident", "completed", "getting better"])) {
    return false;
  }
  return true;
}

function mouseProgress(message: string): boolean {
  const aboutMouse = hasAny(message, ["mouse", "balloon", "clicking", "dragging", "llygoden", "mysz", "raton", "globos"]);
  const progress = hasAny(message, ["balloon", "getting better", "completed", "finished"]);
  return aboutMouse && progress;
}

function step(id: string, en: string, cy: string, pl: string, es: string): StepSpec {
  return { id, note: say(en, cy, pl, es) };
}

const mouseNextSteps: StepSpec[] = [
  step(
    "lesson:put-in-place",
    "Drag things to where they belong. This is a good next step after the balloons.",
    "Llusgwch bethau i'r lle iawn. Cam da nesaf ar ôl y balŵns yw hwn.",
    "Przeciągaj rzeczy na właściwe miejsce. To dobry kolejny krok po balonach.",
    "Arrastra las cosas a su sitio. Es un buen paso después de los globos.",
  ),
  step(
    "game:screen-explorer",
    "Click once to choose something, then click twice to open it.",
    "Cliciwch unwaith i ddewis rhywbeth, yna cliciwch ddwywaith i'w agor.",
    "Kliknij raz, żeby coś wybrać, a potem dwa razy, żeby to otworzyć.",
    "Haz clic una vez para elegir algo y dos veces para abrirlo.",
  ),
  step(
    "scenario:practice-shop",
    "Use the mouse on a pretend shop. Add an item to the basket. Nothing costs real money.",
    "Defnyddiwch y llygoden ar siop ffug. Ychwanegwch eitem at y fasged. Does dim arian go iawn.",
    "Użyj myszy w sklepie do ćwiczeń. Dodaj coś do koszyka. Nie ma prawdziwych pieniędzy.",
    "Usa el ratón en una tienda de práctica. Añade un artículo a la cesta. No hay dinero real.",
  ),
];

const everydaySteps: StepSpec[] = [
  step(
    "course:computer-basics",
    "A short refresher on clicking and dragging. Skip this if the mouse already feels easy.",
    "Adfyfrio byr ar glicio a llusgo. Sgipiwch hwn os yw'r llygoden eisoes yn teimlo'n hawdd.",
    "Krótkie powtórzenie klikania i przeciągania. Pomiń, jeśli mysz jest już łatwa.",
    "Un repaso corto de hacer clic y arrastrar. Sáltalo si el ratón ya te resulta fácil.",
  ),
  step(
    "course:keyboard-skills",
    "A short refresher on typing. Skip this if the keyboard already feels easy.",
    "Adfyfrio byr ar deipio. Sgipiwch hwn os yw'r bysellfwrdd eisoes yn teimlo'n hawdd.",
    "Krótkie powtórzenie pisania. Pomiń, jeśli klawiatura jest już łatwa.",
    "Un repaso corto de escribir. Sáltalo si el teclado ya te resulta fácil.",
  ),
  step(
    "scenario:westford-mail",
    "Open the pretend inbox and read a message. This is not your real email.",
    "Agorwch y blwch derbyn ffug a darllenwch neges. Nid dyma'ch e-bost go iawn.",
    "Otwórz skrzynkę do ćwiczeń i przeczytaj wiadomość. To nie jest twoja prawdziwa poczta.",
    "Abre la bandeja de práctica y lee un mensaje. No es tu correo real.",
  ),
  step(
    "scenario:practice-shop",
    "Search, add something to the basket, and check out. Nothing costs real money.",
    "Chwiliwch, ychwanegwch rywbeth at y fasged, a thalwch. Does dim arian go iawn.",
    "Wyszukaj, dodaj coś do koszyka i przejdź do kasy. Nie ma prawdziwych pieniędzy.",
    "Busca, añade algo a la cesta y paga. No hay dinero real.",
  ),
  step(
    "scenario:practice-bank",
    "Look at the balance, then find a transaction and notice the date and the amount.",
    "Edrychwch ar y balans, yna dewch o hyd i drafodiad a sylwch ar y dyddiad a'r swm.",
    "Sprawdź saldo, potem znajdź transakcję i zobacz datę oraz kwotę.",
    "Mira el saldo, luego encuentra un movimiento y fíjate en la fecha y el importe.",
  ),
  step(
    "scenario:westford-energy",
    "Find the pretend electricity bill and pay it with Westford Bank.",
    "Dewch o hyd i'r bil trydan ffug a'i dalu gyda Westford Bank.",
    "Znajdź ćwiczeniowy rachunek za prąd i zapłać go przez Westford Bank.",
    "Encuentra la factura de luz de práctica y páguela con Westford Bank.",
  ),
  step(
    "scenario:westford-council",
    "Fill in a form, such as checking the bins or sending a message.",
    "Llenwch ffurflen, fel gwirio'r biniau neu anfon neges.",
    "Wypełnij formularz, na przykład sprawdź śmieci albo wyślij wiadomość.",
    "Rellena un formulario, por ejemplo para mirar la basura o enviar un mensaje.",
  ),
];

const confidenceSteps: StepSpec[] = [
  step(
    "scenario:practice-shop",
    "Try a whole task on a pretend shop. Search, add an item, and check out.",
    "Rhowch cynnig ar dasg gyfan ar siop ffug. Chwiliwch, ychwanegwch eitem, a thalwch.",
    "Spróbuj całego zadania w sklepie do ćwiczeń. Wyszukaj, dodaj rzecz i przejdź do kasy.",
    "Prueba una tarea completa en una tienda de práctica. Busca, añade un artículo y paga.",
  ),
  step(
    "scenario:westford-mail",
    "Read and send a practice email. It is not your real inbox.",
    "Darllenwch ac anfonwch e-bost ymarfer. Nid dyma'ch blwch derbyn go iawn.",
    "Przeczytaj i wyślij e-mail do ćwiczeń. To nie jest twoja prawdziwa skrzynka.",
    "Lee y envía un correo de práctica. No es tu bandeja real.",
  ),
  step(
    "scenario:practice-bank",
    "Look at a pretend balance and a transaction when you feel ready.",
    "Edrychwch ar falans ffug a thrafodiad pan fyddwch yn barod.",
    "Gdy będziesz gotowy, zobacz saldo do ćwiczeń i transakcję.",
    "Cuando te sientas listo, mira un saldo de práctica y un movimiento.",
  ),
  step(
    "course:going-online",
    "A calm look at websites and staying safe, if you want a refresher.",
    "Golwg dawel ar wefannau ac aros yn ddiogel, os hoffech adfyfrio.",
    "Spokojne przypomnienie o stronach i bezpieczeństwie, jeśli chcesz je powtórzyć.",
    "Un repaso tranquilo de sitios web y de mantenerte a salvo, si lo quieres.",
  ),
];

const beginnerSteps: StepSpec[] = [
  step(
    "course:computer-basics",
    "Clicking, clicking twice, and dragging. A calm place to start.",
    "Clicio, clicio ddwywaith, a llusgo. Lle tawel i ddechrau.",
    "Klikanie, podwójne klikanie i przeciąganie. Spokojne miejsce na start.",
    "Hacer clic, doble clic y arrastrar. Un lugar tranquilo para empezar.",
  ),
  step(
    "course:keyboard-skills",
    "Finding letters, numbers, and symbols.",
    "Dod o hyd i lythrennau, rhifau, a symbolau.",
    "Szukanie liter, cyfr i symboli.",
    "Encontrar letras, números y símbolos.",
  ),
  step(
    "game:screen-explorer",
    "A game for clicking once and twice. There is no timer.",
    "Gêm ar gyfer clicio unwaith a dwywaith. Does dim amserydd.",
    "Gra w klikanie raz i dwa razy. Nie ma czasu.",
    "Un juego para un clic y dos clics. No hay temporizador.",
  ),
  step(
    "game:key-quest",
    "A game for finding the right key.",
    "Gêm ar gyfer dod o hyd i'r fysell gywir.",
    "Gra w szukanie właściwego klawisza.",
    "Un juego para encontrar la tecla correcta.",
  ),
  step(
    "scenario:practice-shop",
    "A pretend shop, when you feel ready for a whole website.",
    "Siop ffug, pan fyddwch yn barod am wefan gyfan.",
    "Sklep do ćwiczeń, gdy będziesz gotowy na całą stronę.",
    "Una tienda de práctica, cuando te sientas listo para un sitio completo.",
  ),
];

const FOCUSED: Record<Goal, { intro: Copy; steps: StepSpec[] }> = {
  mouse: {
    intro: say(
      "Mouse skills are clicking, clicking twice, and dragging. Start here, and take your time.",
      "Sgiliau llygoden yw clicio, clicio ddwywaith, a llusgo. Dechreuwch yma, a chymerwch eich amser.",
      "Umiejętności myszy to klikanie, podwójne klikanie i przeciąganie. Zacznij tutaj i nie spiesz się.",
      "Las habilidades con el ratón son hacer clic, doble clic y arrastrar. Empieza aquí y tómate tu tiempo.",
    ),
    steps: [
      step("course:computer-basics", "Clicking, clicking twice, and dragging.", "Clicio, clicio ddwywaith, a llusgo.", "Klikanie, podwójne klikanie i przeciąganie.", "Hacer clic, doble clic y arrastrar."),
      step("lesson:mouse", "More practice with clicking, until it feels familiar.", "Mwy o ymarfer clicio, nes ei fod yn teimlo'n gyfarwydd.", "Więcej ćwiczeń klikania, aż stanie się znajome.", "Más práctica con el clic, hasta que resulte familiar."),
      step("game:screen-explorer", "Click once, then twice. There is no timer.", "Cliciwch unwaith, yna dwywaith. Does dim amserydd.", "Kliknij raz, potem dwa razy. Nie ma czasu.", "Haz clic una vez y luego dos. No hay temporizador."),
    ],
  },
  keyboard: {
    intro: say(
      "Keyboard skills are finding keys and typing them. There is no timer.",
      "Sgiliau bysellfwrdd yw dod o hyd i fysellau a'u teipio. Does dim amserydd.",
      "Umiejętności klawiatury to szukanie klawiszy i pisanie. Nie ma czasu.",
      "Las habilidades de teclado son encontrar teclas y escribirlas. No hay temporizador.",
    ),
    steps: [
      step("course:keyboard-skills", "Letters, numbers, and symbols, one small step at a time.", "Llythrennau, rhifau, a symbolau, un cam bach ar y tro.", "Litery, cyfry i symbole, krok po kroku.", "Letras, números y símbolos, un paso pequeño cada vez."),
      step("game:key-quest", "Press the key you see.", "Pwyswch y fysell rydych chi'n ei gweld.", "Naciśnij klawisz, który widzisz.", "Pulsa la tecla que ves."),
      step("game:keyboard-racers", "Each key moves a racer. Still no timer.", "Mae pob fysell yn symud rhedwr. Dim amserydd o hyd.", "Każdy klawisz rusza zawodnika. Nadal bez czasu.", "Cada tecla mueve a un corredor. Sigue sin temporizador."),
    ],
  },
  internet: {
    intro: say(
      "Going online means opening a site, searching, and moving between pages. Then you can try a pretend website.",
      "Mae mynd ar-lein yn golygu agor gwefan, chwilio, a symud rhwng tudalennau. Yna gallwch roi cynnig ar wefan ffug.",
      "Korzystanie z internetu to otwieranie strony, szukanie i przechodzenie między podstronami. Potem możesz spróbować strony do ćwiczeń.",
      "Ir por internet es abrir un sitio, buscar y moverse entre páginas. Después puedes probar un sitio de práctica.",
    ),
    steps: [
      step("course:going-online", "Websites, search, and staying safe.", "Gwefannau, chwilio, ac aros yn ddiogel.", "Strony, szukanie i bezpieczeństwo.", "Sitios, búsqueda y mantenerte a salvo."),
      step("scenario:westford-council", "Find a piece of information on a pretend council site.", "Dewch o hyd i wybodaeth ar wefan cyngor ffug.", "Znajdź informację na stronie urzędu do ćwiczeń.", "Encuentra un dato en un ayuntamiento de práctica."),
    ],
  },
  email: {
    intro: say(
      "You can learn email in small steps, then try a pretend inbox. It is not your real email.",
      "Gallwch ddysgu e-bost mewn camau bach, yna rhoi cynnig ar flwch derbyn ffug. Nid dyma'ch e-bost go iawn.",
      "E-maila możesz nauczyć się małymi krokami, a potem spróbować skrzynki do ćwiczeń. To nie jest twoja prawdziwa poczta.",
      "Puedes aprender el correo en pasos pequeños y luego probar una bandeja de práctica. No es tu correo real.",
    ),
    steps: [
      step("lesson:email", "Read, write, and send, one step at a time.", "Darllenwch, ysgrifennwch, ac anfonwch, un cam ar y tro.", "Czytaj, pisz i wysyłaj, krok po kroku.", "Lee, escribe y envía, un paso cada vez."),
      step("scenario:westford-mail", "Open the pretend inbox and send a practice message.", "Agorwch y blwch derbyn ffug ac anfonwch neges ymarfer.", "Otwórz skrzynkę do ćwiczeń i wyślij wiadomość.", "Abre la bandeja de práctica y envía un mensaje."),
    ],
  },
  shopping: {
    intro: say(
      "Online shopping on ComputerSteps is pretend. Nothing is delivered and nothing costs real money.",
      "Mae siopa ar-lein ar ComputerSteps yn ffug. Does dim byd yn cael ei ddanfon, ac does dim arian go iawn.",
      "Zakupy online w ComputerSteps są do ćwiczeń. Nic nie jest dostarczane i nic nie kosztuje prawdziwych pieniędzy.",
      "Las compras en ComputerSteps son de práctica. No se envía nada y no hay dinero real.",
    ),
    steps: [
      step("lesson:shopping", "Practise searching and a checkout before the full shop.", "Ymarferwch chwilio a til cyn y siop lawn.", "Poćwicz szukanie i kasę przed pełnym sklepem.", "Practica buscar y pagar antes de la tienda completa."),
      step("scenario:practice-shop", "Search, add an item to the basket, and check out with the pretend card.", "Chwiliwch, ychwanegwch eitem at y fasged, a thalwch gyda'r cerdyn ffug.", "Wyszukaj, dodaj rzecz do koszyka i zapłać kartą do ćwiczeń.", "Busca, añade un artículo a la cesta y paga con la tarjeta de práctica."),
    ],
  },
  banking: {
    intro: say(
      "Online banking here is pretend. You can learn what a balance and a transaction look like without your real bank.",
      "Mae bancio ar-lein yma yn ffug. Gallwch ddysgu sut mae balans a thrafodiad yn edrych heb eich banc go iawn.",
      "Bankowość online jest tu do ćwiczeń. Możesz zobaczyć, jak wygląda saldo i transakcja, bez swojego prawdziwego banku.",
      "La banca online aquí es de práctica. Puedes ver cómo son un saldo y un movimiento sin tu banco real.",
    ),
    steps: [
      step("scenario:practice-bank", "Open a practice account, then look at the balance and a transaction.", "Agorwch gyfrif ymarfer, yna edrychwch ar y balans a thrafodiad.", "Otwórz konto do ćwiczeń, potem zobacz saldo i transakcję.", "Abre una cuenta de práctica y mira el saldo y un movimiento."),
      step("scenario:practice-shop", "Pay with the pretend card, then look for that payment in Westford Bank.", "Talwch gyda'r cerdyn ffug, yna chwiliwch am y taliad yn Westford Bank.", "Zapłać kartą do ćwiczeń, potem znajdź tę płatność w Westford Bank.", "Paga con la tarjeta de práctica y luego busca ese pago en Westford Bank."),
      step("scenario:westford-energy", "When the bank feels familiar, pay a pretend electricity bill.", "Pan fydd y banc yn teimlo'n gyfarwydd, talwch fil trydan ffug.", "Gdy bank będzie znajomy, opłać ćwiczeniowy rachunek za prąd.", "Cuando el banco te resulte familiar, paga una factura de luz de práctica."),
    ],
  },
  bills: {
    intro: say(
      "Paying a bill here uses a pretend electricity company and a pretend bank. No real money moves.",
      "Mae talu bil yma yn defnyddio cwmni trydan ffug a banc ffug. Does dim arian go iawn yn symud.",
      "Płacenie rachunku używa tu firmy energetycznej i banku do ćwiczeń. Prawdziwe pieniądze nie przechodzą.",
      "Pagar una factura usa aquí una compañía de luz de práctica y un banco de práctica. No se mueve dinero real.",
    ),
    steps: [
      step("scenario:westford-energy", "Find the latest bill and the date it should be paid.", "Dewch o hyd i'r bil diweddaraf a'r dyddiad y dylid ei dalu.", "Znajdź ostatni rachunek i datę płatności.", "Encuentra la última factura y la fecha de pago."),
      step("scenario:practice-bank", "Pay with Westford Bank, then look for the payment in the account.", "Talwch gyda Westford Bank, yna chwiliwch am y taliad yn y cyfrif.", "Zapłać przez Westford Bank, potem znajdź płatność na koncie.", "Paga con Westford Bank y luego busca el pago en la cuenta."),
    ],
  },
  forms: {
    intro: say(
      "Forms are boxes you fill in on a website. You can practise the steps, then try a pretend council form.",
      "Bocsys rydych chi'n eu llenwi ar wefan yw ffurflenni. Gallwch ymarfer y camau, yna rhoi cynnig ar ffurflen cyngor ffug.",
      "Formularze to pola, które wypełniasz na stronie. Możesz poćwiczyć kroki, a potem spróbować formularza urzędu.",
      "Los formularios son casillas que rellenas en un sitio. Puedes practicar los pasos y luego probar un formulario de un ayuntamiento de práctica.",
    ),
    steps: [
      step("lesson:forms", "Names, addresses, and the other boxes on a form.", "Enwau, cyfeiriadau, a'r bocsys eraill ar ffurflen.", "Imiona, adresy i pozostałe pola formularza.", "Nombres, direcciones y las otras casillas de un formulario."),
      step("scenario:westford-council", "Fill in a practice form. Nothing goes to a real council.", "Llenwch ffurflen ymarfer. Does dim byd yn mynd at gyngor go iawn.", "Wypełnij formularz do ćwiczeń. Nic nie trafia do prawdziwego urzędu.", "Rellena un formulario de práctica. Nada llega a un ayuntamiento real."),
    ],
  },
  jobs: {
    intro: say(
      "Westford Jobs is a pretend jobs site. Nothing is sent to a real employer.",
      "Gwefan swyddi ffug yw Westford Jobs. Does dim byd yn cael ei anfon at gyflogwr go iawn.",
      "Westford Jobs to strona pracy do ćwiczeń. Nic nie trafia do prawdziwego pracodawcy.",
      "Westford Jobs es un sitio de empleo de práctica. No se envía nada a un empleador real.",
    ),
    steps: [
      step("scenario:westford-jobs", "Search for a job, open the advert, and read the hours and the pay.", "Chwiliwch am swydd, agorwch yr hysbyseb, a darllenwch yr oriau a'r cyflog.", "Wyszukaj pracę, otwórz ogłoszenie i przeczytaj godziny oraz płacę.", "Busca un trabajo, abre el anuncio y lee el horario y el sueldo."),
      step("scenario:westford-mail", "After a practice application, look for the confirmation in Westford Mail.", "Ar ôl cais ymarfer, chwiliwch am y cadarnhad yn Westford Mail.", "Po ćwiczeniowym podaniu poszukaj potwierdzenia w Westford Mail.", "Después de una solicitud de práctica, busca la confirmación en Westford Mail."),
    ],
  },
  travel: {
    intro: say(
      "Westford Travel is pretend. You can compare trips and pay with Westford Bank. No real trip is booked.",
      "Mae Westford Travel yn ffug. Gallwch gymharu teithiau a thalu gyda Westford Bank. Does dim taith go iawn yn cael ei harchebu.",
      "Westford Travel jest do ćwiczeń. Możesz porównać podróże i zapłacić przez Westford Bank. Żadna prawdziwa podróż nie jest rezerwowana.",
      "Westford Travel es de práctica. Puedes comparar viajes y pagar con Westford Bank. No se reserva un viaje real.",
    ),
    steps: [
      step("scenario:westford-travel", "Compare two journeys by price and time, then look at the total.", "Cymharwch ddwy daith yn ôl pris ac amser, yna edrychwch ar y cyfanswm.", "Porównaj dwie podróże według ceny i czasu, potem sprawdź sumę.", "Compara dos viajes por precio y hora, y mira el total."),
      step("scenario:practice-bank", "If you pay, use the pretend card, then find the payment in the bank.", "Os ydych chi'n talu, defnyddiwch y cerdyn ffug, yna dewch o hyd i'r taliad yn y banc.", "Jeśli płacisz, użyj karty do ćwiczeń, potem znajdź płatność w banku.", "Si pagas, usa la tarjeta de práctica y luego encuentra el pago en el banco."),
    ],
  },
  phone: {
    intro: say(
      "Westford Mobile is a pretend phone provider. You can read a bill and an allowance without a real contract.",
      "Darparwr ffôn ffug yw Westford Mobile. Gallwch ddarllen bil a lwfans heb gontract go iawn.",
      "Westford Mobile to operator do ćwiczeń. Możesz przeczytać rachunek i pakiet bez prawdziwej umowy.",
      "Westford Mobile es una compañía de teléfono de práctica. Puedes leer una factura y los datos sin un contrato real.",
    ),
    steps: [
      step("scenario:westford-mobile", "Check the data left and the date the bill should be paid.", "Gwiriwch y data sydd ar ôl a'r dyddiad y dylid talu'r bil.", "Sprawdź, ile danych zostało, i datę płatności rachunku.", "Mira los datos que quedan y la fecha de pago de la factura."),
      step("scenario:practice-bank", "Pay the pretend bill with Westford Bank if you want to.", "Talwch y bil ffug gyda Westford Bank os hoffech.", "Jeśli chcesz, opłać ćwiczeniowy rachunek przez Westford Bank.", "Si quieres, paga la factura de práctica con Westford Bank."),
    ],
  },
  parcels: {
    intro: say(
      "Westford Deliveries is a pretend courier. No real parcel is on the way.",
      "Cwmni cludo ffug yw Westford Deliveries. Does dim parsel go iawn ar y ffordd.",
      "Westford Deliveries to kurier do ćwiczeń. Żadna prawdziwa paczka nie jest w drodze.",
      "Westford Deliveries es un mensajero de práctica. No hay un paquete real en camino.",
    ),
    steps: [
      step("scenario:westford-deliveries", "Track the practice code WF48271936 and read the status.", "Olrheiniwch y cod ymarfer WF48271936 a darllenwch y statws.", "Śledź kod ćwiczeniowy WF48271936 i przeczytaj status.", "Sigue el código de práctica WF48271936 y lee el estado."),
    ],
  },
  health: {
    intro: say(
      "Westford Surgery is a pretend GP website. It is not a real surgery. For real medical help, contact your own GP.",
      "Gwefan meddygfa ffug yw Westford Surgery. Nid meddygfa go iawn mohoni. Am help meddygol go iawn, cysylltwch â'ch meddyg eich hun.",
      "Westford Surgery to strona przychodni do ćwiczeń. To nie jest prawdziwa przychodnia. O prawdziwą pomoc poproś swojego lekarza.",
      "Westford Surgery es un centro de salud de práctica. No es un centro real. Para ayuda médica de verdad, contacta con tu médico.",
    ),
    steps: [
      step("scenario:gp-surgery", "Find the opening times, or try a practice form.", "Dewch o hyd i'r amseroedd agor, neu rhowch cynnig ar ffurflen ymarfer.", "Znajdź godziny otwarcia albo spróbuj formularza do ćwiczeń.", "Encuentra el horario o prueba un formulario de práctica."),
      step("lesson:forms", "Practise filling in boxes before a longer form.", "Ymarferwch lenwi bocsys cyn ffurflen hirach.", "Poćwicz wypełnianie pól przed dłuższym formularzem.", "Practica rellenar casillas antes de un formulario más largo."),
    ],
  },
};

const AFTER: Record<Goal, StepSpec[]> = {
  mouse: mouseNextSteps,
  keyboard: FOCUSED.keyboard.steps,
  internet: confidenceSteps.slice(0, 3),
  email: FOCUSED.email.steps,
  shopping: FOCUSED.banking.steps.slice(0, 2),
  banking: FOCUSED.banking.steps.slice(1),
  bills: FOCUSED.forms.steps,
  forms: FOCUSED.email.steps,
  jobs: FOCUSED.jobs.steps.slice(1),
  travel: FOCUSED.travel.steps.slice(1),
  phone: FOCUSED.phone.steps.slice(1),
  parcels: [FOCUSED.shopping.steps[1]],
  health: FOCUSED.health.steps.slice(1),
};

function lessonIntro(detail: Copy): Copy {
  return {
    en: `Here is a one-hour practice lesson. Allow about ten minutes for each part. It is fine to stop early. ${detail.en} Nothing uses real money.`,
    cy: `Dyma wers ymarfer awr o hyd. Rhowch tua deg munud i bob rhan. Mae'n iawn stopio'n gynnar. ${detail.cy ?? detail.en} Does dim arian go iawn.`,
    pl: `Oto lekcja ćwiczeń na godzinę. Na każdą część przeznacz około dziesięciu minut. Można skończyć wcześniej. ${detail.pl ?? detail.en} Nie ma prawdziwych pieniędzy.`,
    es: `Aquí tienes una lección de práctica de una hora. Deja unos diez minutos para cada parte. Puedes parar antes. ${detail.es ?? detail.en} No hay dinero real.`,
  };
}

function realise(specs: readonly StepSpec[], language: LanguageId, practised: readonly string[]): StepsStep[] {
  const filtered = specs.filter((item) => !item.id.startsWith("game:") || !practised.includes(item.id));
  const chosen = filtered.length > 0 ? filtered : specs;
  const steps: StepsStep[] = [];
  for (const item of chosen) {
    const found = activity(item.id);
    if (!found) continue;
    steps.push({ title: found.title, href: found.href, note: copy(item.note, language) });
  }
  return steps;
}

function dedupe(specs: StepSpec[]): StepSpec[] {
  const seen = new Set<string>();
  const result: StepSpec[] = [];
  for (const item of specs) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    result.push(item);
  }
  return result;
}

function finish(id: string, intro: Copy, specs: readonly StepSpec[], context: StepsContext, lesson: boolean): StepsReply {
  const language = context.language;
  const limited = lesson ? specs.slice(0, 4) : specs;
  const steps = realise(limited, language, context.practisedIds);
  let text = copy(lesson ? lessonIntro(intro) : intro, language);
  const leavesThePage = steps.some((item) => item.href.startsWith("/scenarios") || item.href.startsWith("/shop") || item.href.startsWith("/courses") || item.href.startsWith("/games") || item.href.startsWith("/?"));
  if (context.username && leavesThePage) {
    text = `${text}\n\n${copy(signedInNote, language)}`;
  }
  return {
    id: lesson ? `lesson:${id}` : `plan:${id}`,
    text,
    steps,
    links: [],
    suggestions: follow.map((item) => copy(item, language)),
    source: "rules",
  };
}

export function planFor(message: string, context: StepsContext): StepsReply | null {
  if (!isPlanRequest(message)) return null;
  const lesson = wantsLesson(message);
  const { strengths, gaps } = aims(message);
  const life = gaps.filter((goal) => LIFE.includes(goal));

  if (mouseProgress(message) && life.length === 0 && !gaps.some((goal) => goal !== "mouse" && goal !== "keyboard")) {
    return finish(
      "mouse-next",
      say(
        "You are getting used to the mouse. Clicking balloons is a good start. Next, try dragging, then clicking once and twice. After that, a pretend shop is a calm way to use the mouse on a website.",
        "Rydych chi'n dod i arfer â'r llygoden. Mae clicio balŵns yn ddechrau da. Nesaf, rhowch cynnig ar lusgo, yna clicio unwaith a dwywaith. Ar ôl hynny, mae siop ffug yn ffordd dawel o ddefnyddio'r llygoden ar wefan.",
        "Oswajasz się z myszą. Klikanie balonów to dobry początek. Potem spróbuj przeciągania, a następnie klikania raz i dwa razy. Sklep do ćwiczeń to spokojny sposób, żeby użyć myszy na stronie.",
        "Te estás acostumbrando al ratón. Hacer clic en los globos es un buen comienzo. Después prueba a arrastrar y a hacer un clic y dos clics. Luego, una tienda de práctica es una forma tranquila de usar el ratón en un sitio.",
      ),
      mouseNextSteps,
      context,
      lesson,
    );
  }

  if (life.length >= 2) {
    const knowsBasics = strengths.some((goal) => goal === "keyboard" || goal === "mouse" || goal === "internet");
    return finish(
      "everyday",
      knowsBasics
        ? say(
            "You already know your way around a keyboard, a mouse, and the internet. Here is a path for everyday tasks. The first two steps are short refreshers. Skip them if they already feel easy. Every Westford website is pretend, and no real money is involved.",
            "Rydych chi eisoes yn gyfarwydd â bysellfwrdd, llygoden, a'r rhyngrwyd. Dyma lwybr ar gyfer tasgau bob dydd. Adfyfriadau byr yw'r ddau gam cyntaf. Sgipiwch nhw os ydyn nhw eisoes yn teimlo'n hawdd. Mae pob gwefan Westford yn ffug, ac does dim arian go iawn.",
            "Znasz już klawiaturę, mysz i internet. Oto ścieżka codziennych zadań. Dwa pierwsze kroki to krótkie powtórki. Pomiń je, jeśli są już łatwe. Każda strona Westford jest do ćwiczeń i nie ma prawdziwych pieniędzy.",
            "Ya te manejas con el teclado, el ratón e internet. Aquí tienes un camino de tareas cotidianas. Los dos primeros pasos son repasos cortos. Sáltalos si ya te resultan fáciles. Todos los sitios de Westford son de práctica y no hay dinero real.",
          )
        : say(
            "Here is a path for everyday tasks: email, shopping, a pretend bank, a bill, and a form. Skip any step. Every Westford website is pretend, and no real money is involved.",
            "Dyma lwybr ar gyfer tasgau bob dydd: e-bost, siopa, banc ffug, bil, a ffurflen. Sgipiwch unrhyw gam. Mae pob gwefan Westford yn ffug, ac does dim arian go iawn.",
            "Oto ścieżka codziennych zadań: e-mail, zakupy, bank do ćwiczeń, rachunek i formularz. Pomiń dowolny krok. Każda strona Westford jest do ćwiczeń i nie ma prawdziwych pieniędzy.",
            "Aquí tienes un camino de tareas cotidianas: correo, compras, un banco de práctica, una factura y un formulario. Salta cualquier paso. Todos los sitios de Westford son de práctica y no hay dinero real.",
          ),
      everydaySteps,
      context,
      lesson,
    );
  }

  if (gaps.length === 1) {
    const goal = gaps[0];
    return finish(goal, FOCUSED[goal].intro, FOCUSED[goal].steps, context, lesson);
  }

  if (gaps.length > 1) {
    const specs = dedupe(gaps.flatMap((goal) => FOCUSED[goal].steps)).slice(0, 6);
    return finish(
      "mix",
      say(
        "Here is a short path from what you told me. You can do these in any order. Stop whenever you want. The Westford websites are pretend.",
        "Dyma lwybr byr o'r hyn ddywedoch chi wrthyf. Gallwch wneud y rhain mewn unrhyw drefn. Stopiwch pryd bynnag y dymunwch. Mae gwefannau Westford yn ffug.",
        "Oto krótka ścieżka na podstawie tego, co mi powiedziałeś. Możesz robić to w dowolnej kolejności i zatrzymać się, kiedy chcesz. Strony Westford są do ćwiczeń.",
        "Aquí tienes un camino corto a partir de lo que me contaste. Puedes hacerlo en cualquier orden y parar cuando quieras. Los sitios de Westford son de práctica.",
      ),
      specs,
      context,
      lesson,
    );
  }

  const broad = wantsBeginner(message) || lesson || (wantsConfidence(message) && strengths.length > 0);
  const place = placeFor(context.pathname);
  if (!broad && strengths.length === 0 && place) {
    const language = context.language;
    let text = copy(place.guide, language);
    if (context.username) text = `${text}\n\n${copy(signedInNote, language)}`;
    return {
      id: `plan:place:${place.id}`,
      text,
      steps: [],
      links: linksFor(place.nextIds),
      suggestions: [prompts.scenario, prompts.start, prompts.website].map((item) => copy(item, language)),
      source: "rules",
    };
  }

  if (wantsBeginner(message) || hasAny(message, ["new to"])) {
    return finish(
      "beginner",
      say(
        "If you are new to computers, start small. There is no timer and no rush. When the courses and games feel easier, try a pretend shop.",
        "Os ydych chi'n newydd i gyfrifiaduron, dechreuwch yn fach. Does dim amserydd ac does dim brys. Pan fydd y cyrsiau a'r gemau yn teimlo'n haws, rhowch gynnig ar siop ffug.",
        "Jeśli jesteś nowy w komputerach, zacznij od małych kroków. Nie ma czasu ani pośpiechu. Gdy kursy i gry będą łatwiejsze, spróbuj sklepu do ćwiczeń.",
        "Si eres nuevo con los ordenadores, empieza por poco. No hay temporizador ni prisa. Cuando los cursos y los juegos te resulten más fáciles, prueba una tienda de práctica.",
      ),
      beginnerSteps,
      context,
      lesson,
    );
  }

  const basics = strengths.some((goal) => goal === "keyboard" || goal === "mouse" || goal === "internet");
  if (wantsConfidence(message) && basics) {
    return finish(
      "confidence",
      say(
        "You already know how to use a keyboard, a mouse, and the internet. A good next step is a pretend website, where you can try a whole task. Nothing uses real money. You can do these in any order.",
        "Rydych chi eisoes yn gwybod sut i ddefnyddio bysellfwrdd, llygoden, a'r rhyngrwyd. Cam da nesaf yw gwefan ffug, lle gallwch roi cynnig ar dasg gyfan. Does dim arian go iawn. Gallwch wneud y rhain mewn unrhyw drefn.",
        "Potrafisz już używać klawiatury, myszy i internetu. Dobrym kolejnym krokiem jest strona do ćwiczeń, gdzie robisz całe zadanie. Nie ma prawdziwych pieniędzy. Możesz robić to w dowolnej kolejności.",
        "Ya sabes usar un teclado, un ratón e internet. Un buen paso siguiente es un sitio de práctica, donde pruebas una tarea completa. No hay dinero real. Puedes hacerlo en cualquier orden.",
      ),
      confidenceSteps,
      context,
      lesson,
    );
  }

  if (strengths.length > 0) {
    const order: Goal[] = ["mouse", "keyboard", "internet", "email", "shopping", "banking", "bills", "forms", "jobs", "travel", "phone", "parcels", "health"];
    const latest = [...order].reverse().find((goal) => strengths.includes(goal)) ?? strengths[0];
    return finish(
      `after-${latest}`,
      say(
        "Here is a sensible next step from what you have already practised. Stay as long as you like on each one.",
        "Dyma gam nesaf synhwyrol o'r hyn rydych chi eisoes wedi'i ymarfer. Arhoswch cyhyd ag y dymunwch ar bob un.",
        "Oto sensowny kolejny krok po tym, co już poćwiczyłeś. Zostań przy każdym tak długo, jak chcesz.",
        "Aquí tienes un siguiente paso sensato a partir de lo que ya has practicado. Quédate en cada uno el tiempo que quieras.",
      ),
      AFTER[latest],
      context,
      lesson,
    );
  }

  return {
    id: "plan:clarify",
    text: copy(
      say(
        "I can suggest a path if you tell me a little more. Are you new to computers, or do you want to practise something such as email, shopping, or banking?",
        "Gallaf awgrymu llwybr os dywedwch ychydig mwy wrthyf. Ydych chi'n newydd i gyfrifiaduron, neu ydych chi eisiau ymarfer rhywbeth fel e-bost, siopa, neu fancio?",
        "Mogę zaproponować ścieżkę, jeśli powiesz mi trochę więcej. Jesteś nowy w komputerach, czy chcesz poćwiczyć coś takiego jak e-mail, zakupy albo bank?",
        "Puedo sugerirte un camino si me cuentas un poco más. ¿Eres nuevo con los ordenadores o quieres practicar algo como el correo, las compras o el banco?",
      ),
      context.language,
    ),
    steps: [],
    links: [],
    suggestions: [prompts.newStart, prompts.practiseEmail, prompts.neverBank].map((item) => copy(item, context.language)),
    source: "rules",
  };
}
