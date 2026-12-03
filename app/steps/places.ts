import type { Copy } from "./text";
import { say } from "./text";

export type Place = {
  id: string;
  guide: Copy;
  nextIds: string[];
};

const PLACES: { prefix: string; place: Place }[] = [
  {
    prefix: "/scenarios/practice-bank",
    place: {
      id: "bank",
      guide: say(
        "You are on Westford Bank. This is a pretend bank, so the money is not real. Look at the balance, open a transaction, and notice the date and the amount. You can also open a statement. When you are ready, buy something at Westford Foods with the pretend card, then come back and find that payment.",
        "Rydych chi ar Westford Bank. Banc ffug yw hwn, felly dydy'r arian ddim yn real. Edrychwch ar y balans, agorwch drafodiad, a sylwch ar y dyddiad a'r swm. Gallwch hefyd agor cyfriflen. Pan fyddwch yn barod, prynwch rywbeth yn Westford Foods gyda'r cerdyn ffug, yna dewch yn ôl i ddod o hyd i'r taliad.",
        "Jesteś w Westford Bank. To bank do ćwiczeń, więc pieniądze nie są prawdziwe. Sprawdź saldo, otwórz transakcję i zobacz datę oraz kwotę. Możesz też otworzyć wyciąg. Potem kup coś w Westford Foods kartą do ćwiczeń i wróć, żeby znaleźć tę płatność.",
        "Estás en Westford Bank. Es un banco de práctica, así que el dinero no es real. Mira el saldo, abre un movimiento y fíjate en la fecha y el importe. También puedes abrir un extracto. Cuando quieras, compra algo en Westford Foods con la tarjeta de práctica y vuelve para encontrar ese pago.",
      ),
      nextIds: ["scenario:practice-shop", "scenario:westford-energy"],
    },
  },
  {
    prefix: "/shop",
    place: {
      id: "foods",
      guide: say(
        "You are on Westford Foods, a pretend shop. Try searching for an item, add it to the basket, and go to the checkout. Nothing is delivered and nothing costs real money. If you use a Westford Bank username, you can then look for this payment in the bank.",
        "Rydych chi ar Westford Foods, siop ffug. Ceisiwch chwilio am eitem, ei hychwanegu at y fasged, a mynd i'r til. Does dim byd yn cael ei ddanfon, ac does dim arian go iawn. Os ydych chi'n defnyddio enw defnyddiwr Westford Bank, gallwch chwilio am y taliad yn y banc.",
        "Jesteś w Westford Foods, sklepie do ćwiczeń. Wyszukaj coś, dodaj do koszyka i przejdź do kasy. Nic nie zostanie dostarczone i nic nie kosztuje prawdziwych pieniędzy. Z nazwą użytkownika Westford Bank możesz potem znaleźć tę płatność w banku.",
        "Estás en Westford Foods, una tienda de práctica. Busca un artículo, añádelo a la cesta y ve a pagar. No se envía nada y no cuesta dinero real. Si usas un nombre de usuario de Westford Bank, luego puedes buscar ese pago en el banco.",
      ),
      nextIds: ["scenario:practice-bank", "course:forms-shopping"],
    },
  },
  {
    prefix: "/basket",
    place: {
      id: "foods",
      guide: say(
        "You are in the Westford Foods basket. This is still a pretend shop. Check the items, then continue to the checkout when you are ready. Nothing costs real money.",
        "Rydych chi ym masged Westford Foods. Siop ffug yw hon o hyd. Gwiriwch yr eitemau, yna ewch ymlaen i'r til pan fyddwch yn barod. Does dim arian go iawn.",
        "Jesteś w koszyku Westford Foods. To nadal sklep do ćwiczeń. Sprawdź rzeczy i przejdź do kasy, kiedy będziesz gotowy. Nie ma prawdziwych pieniędzy.",
        "Estás en la cesta de Westford Foods. Sigue siendo una tienda de práctica. Revisa los artículos y sigue al pago cuando quieras. No hay dinero real.",
      ),
      nextIds: ["scenario:practice-shop", "scenario:practice-bank"],
    },
  },
  {
    prefix: "/checkout",
    place: {
      id: "foods",
      guide: say(
        "You are checking out at Westford Foods. Use the pretend card details the site gives you. Never type a real bank card. When you have finished, you can look for the payment in Westford Bank.",
        "Rydych chi wrthi'n talu yn Westford Foods. Defnyddiwch fanylion y cerdyn ffug mae'r wefan yn eu rhoi. Peidiwch byth â theipio cerdyn banc go iawn. Pan fyddwch wedi gorffen, gallwch chwilio am y taliad yn Westford Bank.",
        "Jesteś przy kasie Westford Foods. Użyj danych karty do ćwiczeń, które podaje strona. Nigdy nie wpisuj prawdziwej karty. Potem możesz znaleźć płatność w Westford Bank.",
        "Estás pagando en Westford Foods. Usa los datos de la tarjeta de práctica que te da el sitio. Nunca escribas una tarjeta real. Después puedes buscar el pago en Westford Bank.",
      ),
      nextIds: ["scenario:practice-bank"],
    },
  },
  {
    prefix: "/scenarios/energy",
    place: {
      id: "energy",
      guide: say(
        "You are on Westford Energy, a pretend electricity supplier. Try finding the latest bill and the date it should be paid. You can pay it with Westford Bank. The bill is not real.",
        "Rydych chi ar Westford Energy, cyflenwr trydan ffug. Ceisiwch ddod o hyd i'r bil diweddaraf a'r dyddiad y dylid ei dalu. Gallwch ei dalu gyda Westford Bank. Dydy'r bil ddim yn real.",
        "Jesteś w Westford Energy, dostawcy prądu do ćwiczeń. Znajdź ostatni rachunek i datę płatności. Możesz zapłacić przez Westford Bank. Rachunek nie jest prawdziwy.",
        "Estás en Westford Energy, una compañía de luz de práctica. Busca la última factura y la fecha de pago. Puedes pagarla con Westford Bank. La factura no es real.",
      ),
      nextIds: ["scenario:practice-bank", "scenario:westford-council"],
    },
  },
  {
    prefix: "/scenarios/council",
    place: {
      id: "council",
      guide: say(
        "You are on Westford Council, a pretend council website. You can look up Council Tax or bin day, or fill in a form. Nothing you send goes to a real council.",
        "Rydych chi ar Westford Council, gwefan cyngor ffug. Gallwch chwilio am Dreth y Cyngor neu ddiwrnod y bin, neu lenwi ffurflen. Does dim byd rydych chi'n ei anfon yn mynd at gyngor go iawn.",
        "Jesteś na Westford Council, stronie urzędu do ćwiczeń. Możesz sprawdzić podatek albo dzień wywozu śmieci, albo wypełnić formularz. Nic nie trafia do prawdziwego urzędu.",
        "Estás en Westford Council, un ayuntamiento de práctica. Puedes mirar el impuesto o el día de la basura, o rellenar un formulario. Nada llega a un ayuntamiento real.",
      ),
      nextIds: ["lesson:forms", "scenario:westford-mail"],
    },
  },
  {
    prefix: "/scenarios/mail",
    place: {
      id: "mail",
      guide: say(
        "You are on Westford Mail, a pretend inbox. Open a message and read who it is from and what it is about. You can reply, or write a new message to one of the practice organisations. This is not your real email.",
        "Rydych chi ar Westford Mail, blwch derbyn ffug. Agorwch neges a darllenwch pwy sydd wedi ei hanfon a beth yw hi. Gallwch ateb, neu ysgrifennu neges newydd at un o'r sefydliadau ymarfer. Nid dyma'ch e-bost go iawn.",
        "Jesteś w Westford Mail, skrzynce do ćwiczeń. Otwórz wiadomość i zobacz, od kogo jest i o czym. Możesz odpisać albo napisać nową wiadomość do jednej z organizacji ćwiczeniowych. To nie jest twoja prawdziwa poczta.",
        "Estás en Westford Mail, una bandeja de práctica. Abre un mensaje y mira de quién es y de qué trata. Puedes responder o escribir uno nuevo a una organización de práctica. No es tu correo real.",
      ),
      nextIds: ["course:email-messages", "scenario:westford-jobs"],
    },
  },
  {
    prefix: "/scenarios/gp-surgery",
    place: {
      id: "surgery",
      guide: say(
        "You are on Westford Surgery, a pretend GP website. You can look for opening times, order a practice prescription, or fill in a form. It is not a real surgery. For real medical help, contact your own GP.",
        "Rydych chi ar Westford Surgery, gwefan meddygfa ffug. Gallwch chwilio am amseroedd agor, archebu presgripsiwn ymarfer, neu lenwi ffurflen. Nid meddygfa go iawn mohoni. Am help meddygol go iawn, cysylltwch â'ch meddyg eich hun.",
        "Jesteś na Westford Surgery, stronie przychodni do ćwiczeń. Możesz sprawdzić godziny, zamówić ćwiczeniową receptę albo wypełnić formularz. To nie jest prawdziwa przychodnia. O prawdziwą pomoc medyczną poproś swojego lekarza.",
        "Estás en Westford Surgery, un centro de salud de práctica. Puedes ver el horario, pedir una receta de práctica o rellenar un formulario. No es un centro real. Para ayuda médica de verdad, contacta con tu médico.",
      ),
      nextIds: ["scenario:westford-mail", "lesson:forms"],
    },
  },
  {
    prefix: "/scenarios/mobile",
    place: {
      id: "mobile",
      guide: say(
        "You are on Westford Mobile, a pretend mobile phone provider. Look at the data left, the bill, and the date it should be paid. You can pay with Westford Bank. It is practice only.",
        "Rydych chi ar Westford Mobile, darparwr ffôn symudol ffug. Edrychwch ar y data sydd ar ôl, y bil, a'r dyddiad y dylid ei dalu. Gallwch dalu gyda Westford Bank. Ymarfer yn unig yw hwn.",
        "Jesteś w Westford Mobile, operatorze do ćwiczeń. Sprawdź, ile danych zostało, rachunek i datę płatności. Możesz zapłacić przez Westford Bank. To tylko ćwiczenie.",
        "Estás en Westford Mobile, una compañía de móvil de práctica. Mira los datos que quedan, la factura y la fecha de pago. Puedes pagarla con Westford Bank. Es solo práctica.",
      ),
      nextIds: ["scenario:practice-bank"],
    },
  },
  {
    prefix: "/scenarios/deliveries",
    place: {
      id: "deliveries",
      guide: say(
        "You are on Westford Deliveries, a pretend courier. Enter a practice tracking code, such as WF48271936, and read the status. No real parcel is on the way.",
        "Rydych chi ar Westford Deliveries, cwmni cludo ffug. Rhowch god olrhain ymarfer, fel WF48271936, a darllenwch y statws. Does dim parsel go iawn ar y ffordd.",
        "Jesteś w Westford Deliveries, kurierze do ćwiczeń. Wpisz ćwiczeniowy kod, na przykład WF48271936, i przeczytaj status. Żadna prawdziwa paczka nie jest w drodze.",
        "Estás en Westford Deliveries, un mensajero de práctica. Escribe un código de práctica, como WF48271936, y lee el estado. No hay un paquete real en camino.",
      ),
      nextIds: ["scenario:practice-shop"],
    },
  },
  {
    prefix: "/scenarios/travel",
    place: {
      id: "travel",
      guide: say(
        "You are on Westford Travel, a pretend travel website. Compare two journeys by price and time, then look at the total before you pay. No real trip is booked, and the payment uses Westford Bank.",
        "Rydych chi ar Westford Travel, gwefan teithio ffug. Cymharwch ddwy daith yn ôl pris ac amser, yna edrychwch ar y cyfanswm cyn talu. Does dim taith go iawn yn cael ei harchebu, ac mae'r taliad yn defnyddio Westford Bank.",
        "Jesteś w Westford Travel, stronie podróży do ćwiczeń. Porównaj dwie podróże według ceny i czasu, a przed płatnością sprawdź sumę. Żadna prawdziwa podróż nie jest rezerwowana, a płatność idzie przez Westford Bank.",
        "Estás en Westford Travel, un sitio de viajes de práctica. Compara dos viajes por precio y hora, y mira el total antes de pagar. No se reserva un viaje real, y el pago usa Westford Bank.",
      ),
      nextIds: ["scenario:practice-bank"],
    },
  },
  {
    prefix: "/scenarios/jobs",
    place: {
      id: "jobs",
      guide: say(
        "You are on Westford Jobs, a pretend jobs website. Search for a job, open the advert, and read the hours and the pay. You can save it or try a practice application. Nothing is sent to a real employer.",
        "Rydych chi ar Westford Jobs, gwefan swyddi ffug. Chwiliwch am swydd, agorwch yr hysbyseb, a darllenwch yr oriau a'r cyflog. Gallwch ei chadw neu roi cynnig ar gais ymarfer. Does dim byd yn cael ei anfon at gyflogwr go iawn.",
        "Jesteś w Westford Jobs, stronie pracy do ćwiczeń. Wyszukaj ofertę, otwórz ogłoszenie i przeczytaj godziny oraz płacę. Możesz ją zapisać albo spróbować ćwiczeniowego podania. Nic nie trafia do prawdziwego pracodawcy.",
        "Estás en Westford Jobs, un sitio de empleo de práctica. Busca un trabajo, abre el anuncio y lee el horario y el sueldo. Puedes guardarlo o probar una solicitud de práctica. No se envía nada a un empleador real.",
      ),
      nextIds: ["scenario:westford-mail", "lesson:forms"],
    },
  },
  {
    prefix: "/games/screen-explorer",
    place: {
      id: "screen-explorer",
      guide: say(
        "You are in Screen Explorer. Click an icon once to choose it. Click it twice to open it. There is no timer. When that feels familiar, Put Things in Place is a good way to practise dragging.",
        "Rydych chi yn Screen Explorer. Cliciwch eicon unwaith i'w ddewis. Cliciwch ddwywaith i'w agor. Does dim amserydd. Pan fydd hynny'n teimlo'n gyfarwydd, mae Put Things in Place yn ffordd dda o ymarfer llusgo.",
        "Jesteś w Screen Explorer. Kliknij ikonę raz, żeby ją wybrać. Kliknij dwa razy, żeby ją otworzyć. Nie ma czasu. Potem Put Things in Place jest dobrym ćwiczeniem przeciągania.",
        "Estás en Screen Explorer. Haz clic una vez en un icono para elegirlo. Haz clic dos veces para abrirlo. No hay temporizador. Después, Put Things in Place es una buena forma de practicar arrastrar.",
      ),
      nextIds: ["lesson:put-in-place", "scenario:practice-shop"],
    },
  },
  {
    prefix: "/games/key-quest",
    place: {
      id: "key-quest",
      guide: say(
        "You are in Key Quest. A letter, number, or symbol appears. Find that key and press it. There is no timer. Keyboard Racers is a good next game when this feels easier.",
        "Rydych chi yn Key Quest. Mae llythyren, rhif, neu symbol yn ymddangos. Dewch o hyd i'r fysell honno a'i gwasgu. Does dim amserydd. Mae Keyboard Racers yn gêm dda nesaf pan fydd hyn yn haws.",
        "Jesteś w Key Quest. Pojawia się litera, cyfra albo znak. Znajdź ten klawisz i go naciśnij. Nie ma czasu. Keyboard Racers to dobra następna gra, gdy to będzie łatwiejsze.",
        "Estás en Key Quest. Aparece una letra, un número o un símbolo. Encuentra esa tecla y púlsala. No hay temporizador. Keyboard Racers es un buen juego siguiente cuando esto resulte más fácil.",
      ),
      nextIds: ["game:keyboard-racers", "course:keyboard-skills"],
    },
  },
  {
    prefix: "/games",
    place: {
      id: "games",
      guide: say(
        "You are in the games. Pick one and play at your own pace. There is no timer. Screen Explorer practises clicking. Key Quest practises finding keys.",
        "Rydych chi yn y gemau. Dewiswch un a chwaraewch ar eich cyflymder eich hun. Does dim amserydd. Mae Screen Explorer yn ymarfer clicio. Mae Key Quest yn ymarfer dod o hyd i fysellau.",
        "Jesteś w grach. Wybierz jedną i graj we własnym tempie. Nie ma czasu. Screen Explorer ćwiczy klikanie. Key Quest ćwiczy szukanie klawiszy.",
        "Estás en los juegos. Elige uno y juega a tu ritmo. No hay temporizador. Screen Explorer practica el clic. Key Quest practica encontrar teclas.",
      ),
      nextIds: ["game:screen-explorer", "game:key-quest"],
    },
  },
];

export function placeFor(pathname: string): Place | null {
  const path = pathname && pathname !== "/" ? pathname.replace(/\/+$/, "") : "/";
  const matches = PLACES.filter((item) => path === item.prefix || path.startsWith(`${item.prefix}/`));
  matches.sort((a, b) => b.prefix.length - a.prefix.length);
  return matches[0]?.place ?? null;
}
