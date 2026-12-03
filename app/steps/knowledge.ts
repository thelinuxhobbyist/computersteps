import type { Copy } from "./text";
import { hasTerm, normalise, prompts, say } from "./text";

export type Topic = {
  id: string;
  phrases: string[];
  answer: Copy;
  activityIds: string[];
  suggestions: Copy[];
};

const askStart = prompts.start;
const askScenario = prompts.scenario;
const askWebsite = prompts.website;
const askBank = prompts.bank;
const askEmail = prompts.email;
const askDifference = prompts.difference;

function topic(
  id: string,
  phrases: string[],
  answer: Copy,
  activityIds: string[],
  suggestions: Copy[],
): Topic {
  return { id, phrases, answer, activityIds, suggestions };
}

export const TOPICS: readonly Topic[] = [
  topic(
    "about",
    ["what is computersteps", "what does computersteps", "what can i do here", "what is this website", "what is this site", "co to jest computersteps", "que es computersteps"],
    say(
      "ComputerSteps is a free website where you can learn computer skills at your own pace. You can take short courses, play games, and practise on pretend websites called Westford. You do not have to create an account just to look around.",
      "Gwefan am ddim yw ComputerSteps lle gallwch ddysgu sgiliau cyfrifiadur ar eich cyflymder eich hun. Gallwch wneud cyrsiau byr, chwarae gemau, ac ymarfer ar wefannau ffug o'r enw Westford. Does dim rhaid creu cyfrif dim ond i edrych o gwmpas.",
      "ComputerSteps to darmowa strona, na której uczysz się obsługi komputera we własnym tempie. Możesz robić krótkie kursy, grać i ćwiczyć na stronach Westford. Nie musisz zakładać konta, żeby się rozejrzeć.",
      "ComputerSteps es un sitio gratuito para aprender a usar el ordenador a tu ritmo. Puedes hacer cursos cortos, jugar y practicar en sitios de práctica llamados Westford. No hace falta una cuenta solo para mirar.",
    ),
    ["page:courses", "page:games", "page:scenarios"],
    [askWebsite, askStart, askScenario],
  ),
  topic(
    "how-to-use",
    [
      "how do i use this website",
      "how do i use this site",
      "how does this website work",
      "how this website works",
      prompts.website.cy ?? "",
      prompts.website.pl ?? "",
      prompts.website.es ?? "",
    ],
    say(
      "You can look around without a username. Choose Courses to practise one skill, Games to learn by playing, or Scenarios to try a whole task on a pretend website. Open something, read the instruction, and try it. There is no timer. If you are new to computers, the Computer basics course is a calm place to start.",
      "Gallwch edrych o gwmpas heb enw defnyddiwr. Dewiswch Gyrsiau i ymarfer un sgil, Gemau i ddysgu drwy chwarae, neu Senarios i roi cynnig ar dasg gyfan ar wefan ffug. Agorwch rywbeth, darllenwch y cyfarwyddyd, a rhowch gynnig arni. Does dim amserydd. Os ydych chi'n newydd i gyfrifiaduron, mae cwrs Computer basics yn lle tawel i ddechrau.",
      "Możesz się rozejrzeć bez nazwy użytkownika. Wybierz Kursy, żeby ćwiczyć jedną umiejętność, Gry, żeby uczyć się przez zabawę, albo Scenariusze, żeby spróbować całego zadania na stronie do ćwiczeń. Otwórz coś, przeczytaj polecenie i spróbuj. Nie ma czasu. Jeśli jesteś nowy w komputerach, spokojnym startem jest kurs Computer basics.",
      "Puedes mirar sin un nombre de usuario. Elige Cursos para practicar una habilidad, Juegos para aprender jugando, o Escenarios para probar una tarea completa en un sitio de práctica. Abre algo, lee la instrucción e inténtalo. No hay temporizador. Si eres nuevo con los ordenadores, el curso Computer basics es un comienzo tranquilo.",
    ),
    ["page:courses", "course:computer-basics", "page:scenarios"],
    [askStart, askScenario, askDifference],
  ),
  topic(
    "scenario",
    [
      "what is a scenario",
      "whats a scenario",
      "what are scenarios",
      "real money",
      "is this real",
      "are these real",
      "pretend website",
      "pretend websites",
      "simulation",
      "simulated",
      prompts.scenario.cy ?? "",
      prompts.scenario.pl ?? "",
      prompts.scenario.es ?? "",
      "senario",
      "scenariusz",
      "escenario",
    ],
    say(
      "A scenario is a pretend website. You practise a whole task, such as shopping, looking at a bank balance, or sending an email. The Westford websites are not real shops, banks, or councils. No real money moves. Never type a real password or a real bank card.",
      "Gwefan ffug yw senario. Rydych chi'n ymarfer tasg gyfan, fel siopa, edrych ar falans banc, neu anfon e-bost. Nid siopau, banciau, na chynghorau go iawn yw gwefannau Westford. Does dim arian go iawn yn symud. Peidiwch byth â theipio cyfrinair go iawn na cherdyn banc go iawn.",
      "Scenariusz to strona do ćwiczeń. Ćwiczysz całe zadanie, na przykład zakupy, saldo w banku albo wysłanie e-maila. Strony Westford nie są prawdziwymi sklepami, bankami ani urzędami. Prawdziwe pieniądze nie przechodzą. Nigdy nie wpisuj prawdziwego hasła ani prawdziwej karty.",
      "Un escenario es un sitio de práctica. Practicas una tarea completa, como comprar, mirar un saldo o enviar un correo. Los sitios de Westford no son tiendas, bancos ni ayuntamientos reales. No se mueve dinero real. Nunca escribas una contraseña real ni una tarjeta real.",
    ),
    ["page:scenarios", "scenario:practice-shop", "scenario:practice-bank"],
    [askDifference, askBank, askStart],
  ),
  topic(
    "difference",
    [
      "difference between a course and a game",
      "difference between",
      "course and a game",
      "course or a game",
      "course and game",
      prompts.difference.cy ?? "",
      prompts.difference.pl ?? "",
      prompts.difference.es ?? "",
      "gwahaniaeth rhwng cwrs",
      "roznica miedzy kursem",
      "diferencia hay entre un curso",
    ],
    say(
      "A course teaches one skill, such as the mouse, the keyboard, or email. A game lets you practise that kind of skill by playing, and there is no timer. A scenario is a pretend website where you try a whole task, such as paying a bill. Many people start with a course or a game, then try a scenario.",
      "Mae cwrs yn dysgu un sgil, fel y llygoden, y bysellfwrdd, neu e-bost. Mae gêm yn gadael i chi ymarfer sgil drwy chwarae, ac does dim amserydd. Gwefan ffug yw senario, lle rydych chi'n rhoi cynnig ar dasg gyfan, fel talu bil. Mae llawer o bobl yn dechrau gyda chwrs neu gêm, yna'n rhoi cynnig ar senario.",
      "Kurs uczy jednej umiejętności, na przykład myszy, klawiatury albo e-maila. Gra pozwala poćwiczyć taką umiejętność bez mierzenia czasu. Scenariusz to strona do ćwiczeń, gdzie robisz całe zadanie, na przykład opłacasz rachunek. Wiele osób zaczyna od kursu albo gry, a potem próbuje scenariusza.",
      "Un curso enseña una habilidad, como el ratón, el teclado o el correo. Un juego te deja practicar ese tipo de habilidad jugando, y no hay temporizador. Un escenario es un sitio de práctica donde pruebas una tarea completa, como pagar una factura. Muchas personas empiezan con un curso o un juego y luego prueban un escenario.",
    ),
    ["page:courses", "page:games", "page:scenarios"],
    [askStart, askScenario, askWebsite],
  ),
  topic(
    "courses",
    ["what is a course", "about the courses", "about courses", "which course", "the courses"],
    say(
      "Courses are short lessons. Each one covers one area, such as clicking, typing, files, or email. You read an instruction, try the task, and move on when you are ready. There is no rush and no timer.",
      "Gwersi byr yw cyrsiau. Mae pob un yn ymdrin ag un maes, fel clicio, teipio, ffeiliau, neu e-bost. Rydych chi'n darllen cyfarwyddyd, yn rhoi cynnig ar y dasg, ac yn symud ymlaen pan fyddwch yn barod. Does dim brys ac does dim amserydd.",
      "Kursy to krótkie lekcje. Każdy dotyczy jednej rzeczy, na przykład klikania, pisania, plików albo e-maila. Czytasz polecenie, próbujesz i idziesz dalej, kiedy jesteś gotowy. Nie ma pośpiechu ani czasu.",
      "Los cursos son lecciones cortas. Cada uno trata de un tema, como hacer clic, escribir, archivos o el correo. Lees una instrucción, pruebas la tarea y sigues cuando estás listo. No hay prisa ni temporizador.",
    ),
    ["page:courses", "course:computer-basics"],
    [askDifference, askStart, askWebsite],
  ),
  topic(
    "games",
    ["what is a game", "what are the games", "computersteps games", "the games", "play a game"],
    say(
      "Games are a playful way to practise. You might press the right key, click an icon, or find a flag. There is no timer and nothing to get wrong in front of other people. Screen Explorer is good for clicking. Key Quest is good for finding keys.",
      "Ffordd chwaraeog o ymarfer yw gemau. Efallai y byddwch yn pwyso'r fysell gywir, yn clicio eicon, neu'n dod o hyd i faner. Does dim amserydd, a does dim rhaid poeni am wneud camgymeriad o flaen pobl eraill. Mae Screen Explorer yn dda ar gyfer clicio. Mae Key Quest yn dda ar gyfer dod o hyd i fysellau.",
      "Gry to spokojny sposób ćwiczenia. Możesz nacisnąć właściwy klawisz, kliknąć ikonę albo znaleźć flagę. Nie ma czasu i nikt nie patrzy, jeśli się pomylisz. Screen Explorer jest dobry do klikania. Key Quest jest dobry do szukania klawiszy.",
      "Los juegos son una forma tranquila de practicar. Puedes pulsar la tecla correcta, hacer clic en un icono o encontrar una bandera. No hay temporizador y no pasa nada si te equivocas. Screen Explorer va bien para el clic. Key Quest va bien para encontrar teclas.",
    ),
    ["page:games", "game:screen-explorer", "game:key-quest"],
    [askDifference, askStart, askWebsite],
  ),
  topic(
    "username",
    ["username", "user name", "do i need an account", "create an account", "need an account", "sign in", "log in", "login", "nazwa uzytkownika", "nombre de usuario", "enw defnyddiwr"],
    say(
      "Some Westford websites remember your practice with a username you choose. It is not a password. You can still use the courses and games without one. Please do not use a password from your real email or bank. One username works across the Westford websites, so a payment at Westford Foods can show on Westford Bank.",
      "Mae rhai gwefannau Westford yn cofio'ch ymarfer gydag enw defnyddiwr rydych chi'n ei ddewis. Nid cyfrinair mohono. Gallwch ddefnyddio'r cyrsiau a'r gemau heb un o hyd. Peidiwch â defnyddio cyfrinair o'ch e-bost neu'ch banc go iawn. Mae un enw defnyddiwr yn gweithio ar draws gwefannau Westford, felly gall taliad yn Westford Foods ymddangos ar Westford Bank.",
      "Niektóre strony Westford pamiętają twoje ćwiczenia pod nazwą użytkownika, którą sam wybierasz. To nie jest hasło. Kursy i gry działają też bez niej. Nie używaj hasła od prawdziwej poczty albo banku. Jedna nazwa działa na stronach Westford, więc płatność w Westford Foods może pojawić się w Westford Bank.",
      "Algunos sitios de Westford recuerdan tu práctica con un nombre de usuario que eliges tú. No es una contraseña. Los cursos y los juegos funcionan igual sin uno. No uses una contraseña de tu correo o banco reales. Un mismo nombre funciona en los sitios de Westford, así que un pago en Westford Foods puede aparecer en Westford Bank.",
    ),
    ["scenario:practice-bank", "page:scenarios"],
    [askScenario, askBank, askWebsite],
  ),
  topic(
    "bank",
    [
      "how do i use westford bank",
      "what is westford bank",
      "westford bank",
      "online banking",
      "bank balance",
      "bank statement",
      "transactions",
      prompts.bank.cy ?? "",
      prompts.bank.pl ?? "",
      prompts.bank.es ?? "",
      "bancio",
      "bankowosci",
      "banco",
      "banca",
    ],
    say(
      "Westford Bank is a pretend bank. You can open a practice account, see a balance, look at transactions, and open a statement. The money is not real. You can use the pretend card at other Westford websites, such as Westford Foods. Never type your real bank details.",
      "Banc ffug yw Westford Bank. Gallwch agor cyfrif ymarfer, gweld balans, edrych ar drafodion, ac agor cyfriflen. Dydy'r arian ddim yn real. Gallwch ddefnyddio'r cerdyn ffug ar wefannau Westford eraill, fel Westford Foods. Peidiwch byth â theipio'ch manylion banc go iawn.",
      "Westford Bank to bank do ćwiczeń. Możesz otworzyć konto, zobaczyć saldo, przejrzeć transakcje i otworzyć wyciąg. Pieniądze nie są prawdziwe. Karty do ćwiczeń możesz użyć na innych stronach Westford, na przykład w Westford Foods. Nigdy nie wpisuj prawdziwych danych bankowych.",
      "Westford Bank es un banco de práctica. Puedes abrir una cuenta, ver un saldo, mirar movimientos y abrir un extracto. El dinero no es real. Puedes usar la tarjeta de práctica en otros sitios de Westford, como Westford Foods. Nunca escribas tus datos bancarios reales.",
    ),
    ["scenario:practice-bank", "scenario:practice-shop"],
    [askScenario, askEmail, askStart],
  ),
  topic(
    "shopping",
    ["westford foods", "online shopping", "shopping online", "pretend shop", "shop online", "siopa", "zakupy", "compras"],
    say(
      "Westford Foods is a pretend shop for food, household things, toys, and technology. You can search, add items to a basket, and check out with a pretend card. Nothing is really delivered, and nothing costs real money. The Shopping online lesson is there if you want to practise the steps first.",
      "Siop ffug yw Westford Foods ar gyfer bwyd, pethau'r tŷ, teganau, a thechnoleg. Gallwch chwilio, ychwanegu eitemau at fasged, a thalu gyda cherdyn ffug. Does dim byd yn cael ei ddanfon mewn gwirionedd, ac does dim arian go iawn. Mae gwers Siopa ar-lein yno os hoffech ymarfer y camau yn gyntaf.",
      "Westford Foods to sklep do ćwiczeń: żywność, rzeczy do domu, zabawki i technologia. Możesz szukać, dodać rzeczy do koszyka i zapłacić kartą do ćwiczeń. Nic nie jest naprawdę dostarczane i nic nie kosztuje prawdziwych pieniędzy. Lekcja zakupów online jest, jeśli chcesz najpierw poćwiczyć kroki.",
      "Westford Foods es una tienda de práctica de comida, cosas del hogar, juguetes y tecnología. Puedes buscar, añadir artículos a la cesta y pagar con una tarjeta de práctica. No se envía nada de verdad y no cuesta dinero real. La lección de compras está ahí si quieres practicar los pasos primero.",
    ),
    ["scenario:practice-shop", "lesson:shopping", "course:forms-shopping"],
    [askBank, askScenario, askStart],
  ),
  topic(
    "mail",
    [
      "how do i practise sending an email",
      "how do i practice sending an email",
      "sending an email",
      "send an email",
      "practise email",
      "practice email",
      "westford mail",
      "email",
      "e-mail",
      "inbox",
      prompts.email.cy ?? "",
      prompts.email.pl ?? "",
      prompts.email.es ?? "",
      "e-bost",
      "e bost",
      "correo",
      "poczty",
    ],
    say(
      "You can practise email in two places. The Email course teaches reading, writing, and sending, one small step at a time. Westford Mail is a pretend inbox for the same username as the other Westford websites. Messages about jobs, orders, and bills can appear there. It is not your real email.",
      "Gallwch ymarfer e-bost mewn dau le. Mae'r cwrs E-bost yn dysgu darllen, ysgrifennu, ac anfon, un cam bach ar y tro. Blwch derbyn ffug yw Westford Mail ar gyfer yr un enw defnyddiwr â gwefannau Westford eraill. Gall negeseuon am swyddi, archebion, a biliau ymddangos yno. Nid dyma'ch e-bost go iawn.",
      "E-maila możesz poćwiczyć w dwóch miejscach. Kurs e-maila uczy czytania, pisania i wysyłania, krok po kroku. Westford Mail to skrzynka do ćwiczeń z tą samą nazwą użytkownika co inne strony Westford. Mogą tam pojawić się wiadomości o pracy, zamówieniach i rachunkach. To nie jest twoja prawdziwa poczta.",
      "Puedes practicar el correo en dos sitios. El curso de correo enseña a leer, escribir y enviar, un paso pequeño cada vez. Westford Mail es una bandeja de práctica con el mismo nombre de usuario que los otros sitios de Westford. Ahí pueden aparecer mensajes de empleos, pedidos y facturas. No es tu correo real.",
    ),
    ["course:email-messages", "lesson:email", "scenario:westford-mail"],
    [askScenario, askBank, askStart],
  ),
  topic(
    "energy",
    ["westford energy", "electricity", "pay a bill", "paying a bill", "energy bill", "meter reading", "rachunek za prad", "factura de la luz"],
    say(
      "Westford Energy is a pretend electricity supplier. You can read a bill, look at energy use, and pay with your Westford Bank account. The bill is not real. It is a safe way to practise paying a bill online.",
      "Cyflenwr trydan ffug yw Westford Energy. Gallwch ddarllen bil, edrych ar y defnydd o ynni, a thalu gyda'ch cyfrif Westford Bank. Dydy'r bil ddim yn real. Ffordd ddiogel o ymarfer talu bil ar-lein yw hwn.",
      "Westford Energy to dostawca prądu do ćwiczeń. Możesz przeczytać rachunek, sprawdzić zużycie i zapłacić kontem Westford Bank. Rachunek nie jest prawdziwy. To spokojny sposób, żeby poćwiczyć płacenie rachunku online.",
      "Westford Energy es una compañía de luz de práctica. Puedes leer una factura, mirar el consumo y pagarla con Westford Bank. La factura no es real. Es una forma segura de practicar pagar una factura por internet.",
    ),
    ["scenario:westford-energy", "scenario:practice-bank"],
    [askBank, askScenario, askStart],
  ),
  topic(
    "council",
    ["westford council", "council tax", "bin collection", "bin day", "online form", "fill in a form", "filling in a form", "cyngor", "urzad", "ayuntamiento"],
    say(
      "Westford Council is a pretend council website. You can look at Council Tax, check bin days, and fill in a form. It is a good place to practise forms and finding information. Nothing you send goes to a real council.",
      "Gwefan cyngor ffug yw Westford Council. Gallwch edrych ar Dreth y Cyngor, gwirio diwrnodau'r bin, a llenwi ffurflen. Lle da i ymarfer ffurflenni a dod o hyd i wybodaeth yw hwn. Does dim byd rydych chi'n ei anfon yn mynd at gyngor go iawn.",
      "Westford Council to strona urzędu do ćwiczeń. Możesz sprawdzić podatek, dzień wywozu śmieci i wypełnić formularz. To dobre miejsce, żeby poćwiczyć formularze i szukanie informacji. Nic nie trafia do prawdziwego urzędu.",
      "Westford Council es un ayuntamiento de práctica. Puedes mirar el impuesto, el día de la basura y rellenar un formulario. Es un buen sitio para practicar formularios y buscar información. Nada de lo que envías llega a un ayuntamiento real.",
    ),
    ["scenario:westford-council", "lesson:forms", "course:forms-shopping"],
    [askScenario, askEmail, askStart],
  ),
  topic(
    "surgery",
    ["westford surgery", "gp surgery", "the surgery", "prescription", "my gp", "doctor", "meddygfa", "przychodni", "medico"],
    say(
      "Westford Surgery is a pretend GP surgery website. You can find opening times, order a practice prescription, and fill in an online form. It is not a real surgery. For real medical help, contact your own GP or the right health service.",
      "Gwefan meddygfa ffug yw Westford Surgery. Gallwch ddod o hyd i amseroedd agor, archebu presgripsiwn ymarfer, a llenwi ffurflen ar-lein. Nid meddygfa go iawn mohoni. Am help meddygol go iawn, cysylltwch â'ch meddyg eich hun neu'r gwasanaeth iechyd cywir.",
      "Westford Surgery to strona przychodni do ćwiczeń. Możesz znaleźć godziny otwarcia, zamówić ćwiczeniową receptę i wypełnić formularz. To nie jest prawdziwa przychodnia. O prawdziwą pomoc medyczną poproś swojego lekarza albo właściwą służbę zdrowia.",
      "Westford Surgery es un centro de salud de práctica. Puedes ver el horario, pedir una receta de práctica y rellenar un formulario. No es un centro real. Para ayuda médica de verdad, contacta con tu médico o con el servicio de salud adecuado.",
    ),
    ["scenario:gp-surgery", "lesson:forms"],
    [askScenario, askWebsite, askStart],
  ),
  topic(
    "mobile",
    ["westford mobile", "mobile phone", "data allowance", "phone bill", "telefon komorkowy", "movil"],
    say(
      "Westford Mobile is a pretend mobile phone provider. You can check a data allowance, read a bill, compare plans, and pay with Westford Bank. It is practice only. No real phone contract is involved.",
      "Darparwr ffôn symudol ffug yw Westford Mobile. Gallwch wirio lwfans data, darllen bil, cymharu cynlluniau, a thalu gyda Westford Bank. Ymarfer yn unig yw hwn. Does dim contract ffôn go iawn.",
      "Westford Mobile to operator komórkowy do ćwiczeń. Możesz sprawdzić pakiet danych, przeczytać rachunek, porównać plany i zapłacić przez Westford Bank. To tylko ćwiczenie. Nie ma prawdziwej umowy telefonicznej.",
      "Westford Mobile es una compañía de móvil de práctica. Puedes ver los datos que quedan, leer una factura, comparar planes y pagar con Westford Bank. Es solo práctica. No hay un contrato de teléfono real.",
    ),
    ["scenario:westford-mobile", "scenario:practice-bank"],
    [askBank, askScenario, askStart],
  ),
  topic(
    "deliveries",
    ["westford deliveries", "tracking code", "track a parcel", "parcel", "courier", "paczka", "paquete", "parsel"],
    say(
      "Westford Deliveries is a pretend courier. You can track a practice code, such as WF48271936, read the status, and choose a delivery option. No real parcel is on the way.",
      "Cwmni cludo ffug yw Westford Deliveries. Gallwch olrhain cod ymarfer, fel WF48271936, darllen y statws, a dewis opsiwn dosbarthu. Does dim parsel go iawn ar y ffordd.",
      "Westford Deliveries to kurier do ćwiczeń. Możesz śledzić kod ćwiczeniowy, na przykład WF48271936, przeczytać status i wybrać opcję dostawy. Żadna prawdziwa paczka nie jest w drodze.",
      "Westford Deliveries es un mensajero de práctica. Puedes seguir un código de práctica, como WF48271936, leer el estado y elegir una opción de entrega. No hay un paquete real en camino.",
    ),
    ["scenario:westford-deliveries", "scenario:practice-shop"],
    [askScenario, askWebsite, askStart],
  ),
  topic(
    "travel",
    ["westford travel", "book a flight", "flights", "hotel", "holiday booking", "podroz", "viaje", "taith"],
    say(
      "Westford Travel is a pretend travel website. You can compare flights and places to stay, check the total, and pay with Westford Bank. No real trip is booked.",
      "Gwefan deithio ffug yw Westford Travel. Gallwch gymharu hediadau a lleoedd i aros, gwirio'r cyfanswm, a thalu gyda Westford Bank. Does dim taith go iawn yn cael ei harchebu.",
      "Westford Travel to strona podróży do ćwiczeń. Możesz porównać loty i noclegi, sprawdzić sumę i zapłacić przez Westford Bank. Żadna prawdziwa podróż nie jest rezerwowana.",
      "Westford Travel es un sitio de viajes de práctica. Puedes comparar vuelos y alojamientos, mirar el total y pagar con Westford Bank. No se reserva un viaje real.",
    ),
    ["scenario:westford-travel", "scenario:practice-bank"],
    [askBank, askScenario, askStart],
  ),
  topic(
    "jobs",
    ["westford jobs", "job application", "apply for a job", "jobs", "a job", "cv", "swydd", "praca", "empleo"],
    say(
      "Westford Jobs is a pretend jobs website. You can search, compare jobs, and fill in a practice application. It does not send anything to a real employer. A confirmation can appear in Westford Mail.",
      "Gwefan swyddi ffug yw Westford Jobs. Gallwch chwilio, cymharu swyddi, a llenwi cais ymarfer. Dydy hi ddim yn anfon unrhyw beth at gyflogwr go iawn. Gall cadarnhad ymddangos yn Westford Mail.",
      "Westford Jobs to strona pracy do ćwiczeń. Możesz szukać, porównywać oferty i wypełnić ćwiczeniowe podanie. Nic nie trafia do prawdziwego pracodawcy. Potwierdzenie może pojawić się w Westford Mail.",
      "Westford Jobs es un sitio de empleo de práctica. Puedes buscar, comparar trabajos y rellenar una solicitud de práctica. No envía nada a un empleador real. La confirmación puede aparecer en Westford Mail.",
    ),
    ["scenario:westford-jobs", "scenario:westford-mail", "lesson:forms"],
    [askEmail, askScenario, askStart],
  ),
  topic(
    "mouse",
    ["mouse skills", "use the mouse", "using a mouse", "using the mouse", "the mouse", "balloon", "dragging", "drag and drop", "double click", "double-click", "clicking", "llygoden", "mysz", "raton"],
    say(
      "Mouse skills are clicking, clicking twice, and dragging. Computer basics and Mouse skills are calm places to practise. Screen Explorer is a game for clicking once and twice. Put Things in Place is for dragging. The balloon activities are in the Play and learn course.",
      "Sgiliau llygoden yw clicio, clicio ddwywaith, a llusgo. Mae Sylfaeni cyfrifiadur a Sgiliau llygoden yn llefydd tawel i ymarfer. Gêm ar gyfer clicio unwaith a dwywaith yw Screen Explorer. Mae Put Things in Place ar gyfer llusgo. Mae'r gweithgareddau balŵn yng nghwrs Chwarae a dysgu.",
      "Umiejętności myszy to klikanie, podwójne klikanie i przeciąganie. Podstawy komputera i umiejętności myszy to spokojne miejsca do ćwiczeń. Screen Explorer to gra w klikanie raz i dwa razy. Put Things in Place jest do przeciągania. Balony są w kursie Zabawa i nauka.",
      "Las habilidades con el ratón son hacer clic, hacer doble clic y arrastrar. Los fundamentos del ordenador y las habilidades con el ratón son lugares tranquilos para practicar. Screen Explorer es un juego para un clic y dos clics. Put Things in Place es para arrastrar. Los globos están en el curso de jugar y aprender.",
    ),
    ["course:computer-basics", "lesson:mouse", "lesson:put-in-place", "game:screen-explorer", "course:play-learn"],
    [askStart, askDifference, askWebsite],
  ),
  topic(
    "keyboard",
    ["keyboard", "typing", "key quest", "find the keys", "klawiatur", "teclado", "bysellfwrdd"],
    say(
      "Keyboard skills are finding letters, numbers, and symbols, then typing them. Start with the Keyboard skills course, or play Key Quest, where you press the key you see. There is no timer.",
      "Sgiliau bysellfwrdd yw dod o hyd i lythrennau, rhifau, a symbolau, yna eu teipio. Dechreuwch gyda'r cwrs Sgiliau bysellfwrdd, neu chwaraewch Key Quest, lle rydych chi'n pwyso'r fysell rydych chi'n ei gweld. Does dim amserydd.",
      "Umiejętności klawiatury to szukanie liter, cyfr i symboli, a potem ich pisanie. Zacznij od kursu klawiatury albo zagraj w Key Quest, gdzie naciskasz klawisz, który widzisz. Nie ma czasu.",
      "Las habilidades de teclado son encontrar letras, números y símbolos, y luego escribirlos. Empieza con el curso de teclado o juega a Key Quest, donde pulsas la tecla que ves. No hay temporizador.",
    ),
    ["course:keyboard-skills", "game:key-quest", "game:keyboard-racers"],
    [askStart, askDifference, askWebsite],
  ),
  topic(
    "internet",
    ["browse the internet", "browsing the internet", "using the internet", "search the internet", "going online", "use a website", "przegladark", "navegar", "pori"],
    say(
      "Going online covers opening a website, searching, and moving between pages. The Going online course practises that in small steps. When you want a whole pretend website, Westford Council and Westford Foods are calm places to try. Never type a real password into a practice site.",
      "Mae mynd ar-lein yn cynnwys agor gwefan, chwilio, a symud rhwng tudalennau. Mae'r cwrs Mynd ar-lein yn ymarfer hynny mewn camau bach. Pan fyddwch eisiau gwefan ffug gyfan, mae Westford Council a Westford Foods yn llefydd tawel i roi cynnig arnyn nhw. Peidiwch byth â theipio cyfrinair go iawn ar safle ymarfer.",
      "Korzystanie z internetu to otwieranie strony, szukanie i przechodzenie między podstronami. Kurs o internecie ćwiczy to małymi krokami. Gdy chcesz całą stronę do ćwiczeń, Westford Council i Westford Foods są spokojnym miejscem. Nigdy nie wpisuj prawdziwego hasła na stronie ćwiczeniowej.",
      "Ir por internet incluye abrir un sitio, buscar y moverse entre páginas. El curso de internet lo practica en pasos pequeños. Cuando quieras un sitio de práctica completo, Westford Council y Westford Foods son lugares tranquilos. Nunca escribas una contraseña real en un sitio de práctica.",
    ),
    ["course:going-online", "scenario:westford-council", "scenario:practice-shop"],
    [askSafety(), askScenario, askStart],
  ),
  topic(
    "safety",
    ["password", "passwords", "stay safe", "staying safe", "real password", "bank card", "personal information", "cyfrinair", "haslo", "contrasena"],
    say(
      "I will never ask for your real password, bank card, or private personal details. Please do not type them here. On the Westford websites, use only the practice username and the pretend card details the site gives you. Real passwords belong only on real websites you trust.",
      "Ni fyddaf byth yn gofyn am eich cyfrinair go iawn, cerdyn banc, na manylion personol preifat. Peidiwch â'u teipio yma. Ar wefannau Westford, defnyddiwch yr enw defnyddiwr ymarfer a manylion y cerdyn ffug mae'r wefan yn eu rhoi yn unig. Mae cyfrineiriau go iawn yn perthyn i wefannau go iawn rydych chi'n ymddiried ynddyn nhw yn unig.",
      "Nigdy nie poproszę o prawdziwe hasło, kartę bankową ani prywatne dane. Nie wpisuj ich tutaj. Na stronach Westford używaj tylko nazwy do ćwiczeń i danych karty, które podaje strona. Prawdziwe hasła wpisuj tylko na prawdziwych stronach, którym ufasz.",
      "Nunca te pediré tu contraseña real, tu tarjeta ni datos personales privados. No los escribas aquí. En los sitios de Westford, usa solo el nombre de práctica y los datos de la tarjeta de práctica que te da el sitio. Las contraseñas reales solo van en sitios reales en los que confías.",
    ),
    ["course:going-online", "lesson:safety", "page:scenarios"],
    [askScenario, askBank, askWebsite],
  ),
  topic(
    "tutors",
    ["for libraries", "library", "librarian", "tutor", "tutors", "community group", "llyfrgell", "bibliotek", "biblioteca"],
    say(
      "ComputerSteps is free for libraries, tutors, and community groups. A learner can explore alone or with someone beside them. There is a short page for libraries and tutors. If you tell me what a person or a group needs, I can suggest a learning plan. I will not ask for anyone's private details.",
      "Mae ComputerSteps am ddim i lyfrgelloedd, tiwtoriaid, a grwpiau cymunedol. Gall dysgwr archwilio ar eu pen eu hun neu gyda rhywun wrth eu hymyl. Mae tudalen fer i lyfrgelloedd a thiwtoriaid. Os dywedwch wrthyf beth mae person neu grŵp ei angen, gallaf awgrymu cynllun dysgu. Ni fyddaf yn gofyn am fanylion preifat neb.",
      "ComputerSteps jest darmowe dla bibliotek, tutorów i grup. Uczący się może działać sam albo z kimś obok. Jest krótka strona dla bibliotek i tutorów. Jeśli powiesz, czego potrzebuje osoba albo grupa, zaproponuję plan nauki. Nie poproszę o niczyje prywatne dane.",
      "ComputerSteps es gratuito para bibliotecas, tutores y grupos. Una persona puede explorar sola o con alguien al lado. Hay una página corta para bibliotecas y tutores. Si me dices qué necesita una persona o un grupo, puedo sugerir un plan. No pediré datos privados de nadie.",
    ),
    ["page:libraries", "page:courses", "page:scenarios"],
    [askStart, askScenario, prompts.neverBank],
  ),
];

function askSafety(): Copy {
  return say(
    "How do I stay safe on a practice website?",
    "Sut ydw i'n aros yn ddiogel ar wefan ymarfer?",
    "Jak być bezpiecznym na stronie do ćwiczeń?",
    "¿Cómo me mantengo a salvo en un sitio de práctica?",
  );
}

export function bestTopic(message: string): { topic: Topic; score: number } | null {
  let best: { topic: Topic; score: number; span: number } | null = null;
  for (const item of TOPICS) {
    let score = 0;
    let span = 0;
    for (const phrase of item.phrases) {
      if (!phrase || !hasTerm(message, phrase)) continue;
      const words = normalise(phrase).split(" ").filter(Boolean).length;
      const value = words >= 4 ? 36 : words === 3 ? 28 : words === 2 ? 18 : 10;
      score += value;
      span = Math.max(span, words);
    }
    if (!best || score > best.score || (score === best.score && span > best.span)) {
      best = { topic: item, score, span };
    }
  }
  if (!best || best.score < 10) return null;
  return { topic: best.topic, score: best.score };
}
