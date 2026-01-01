
import { NewsItem } from './types';

export const INITIAL_DATA: NewsItem[] = [
  // --- EN MANN FRA BERGEN (Eksisterende + nye) ---
  { subject: "En mann", origin: "Fra Bergen", action: "Synger Nystemten", context: "for å overdøve lyden av naboens gressklipper" },
  { subject: "En mann", origin: "Fra Bergen", action: "Synger Nystemten", context: "hver gang Brann taper en fotballkamp" },
  { subject: "En mann", origin: "Fra Bergen", action: "Bygger hytter i trærne", context: "for uteliggere" },
  { subject: "En mann", origin: "Fra Bergen", action: "Padler kajakk i regnværet", context: "fordi han nekter å bruke paraply" },

  // --- EN KVINNE FRA BERGEN (Nye!) ---
  { subject: "En kvinne", origin: "Fra Bergen", action: "Strikker genser til Holberg-statuen", context: "for at han ikke skal fryse i vinter" },
  { subject: "En kvinne", origin: "Fra Bergen", action: "Lager verdens største skillingsbolle", context: "for å sette ny verdensrekord" },
  { subject: "En kvinne", origin: "Fra Bergen", action: "Selger regnvann på flaske", context: "som eksklusiv suvenir til turister" },
  { subject: "En kvinne", origin: "Fra Bergen", action: "Går på Fløyen i høyhælte sko", context: "fordi hun skal rett i bryllup etterpå" },

  // --- EN MANN FRA OSLO ---
  { subject: "En mann", origin: "Fra Oslo", action: "Går på ski på Karl Johan", context: "for å protestere mot manglende snømåking" },
  { subject: "En mann", origin: "Fra Oslo", action: "Klatrer opp i Barcode-byggene", context: "for å finne bedre mobilsignal" },
  { subject: "En mann", origin: "Fra Oslo", action: "Står i kø for en ny type bolle", context: "fordi han trodde det var vaksinekø" },

  // --- EN KVINNE FRA OSLO ---
  { subject: "En kvinne", origin: "Fra Oslo", action: "Drikker kaffe latte", context: "for å redde regnskogen" },
  { subject: "En kvinne", origin: "Fra Oslo", action: "Jogger på taket", context: "for å unngå trikken" },
  { subject: "En kvinne", origin: "Fra Oslo", action: "Leier ut en bod på 2 kvm", context: "for 15.000 kroner i måneden" },

  // --- EN MANN FRA TRONDHEIM ---
  { subject: "En mann", origin: "Fra Trondheim", action: "Spiser karsk med skje", context: "for å få det til å vare lenger" },
  { subject: "En mann", origin: "Fra Trondheim", action: "Aker ned Lykkens Portal", context: "på en gammel dør han fant i kjelleren" },

  // --- ANDRE ---
  { subject: "En ungdom", origin: "Fra Trondheim", action: "Sykler på ett hjul", context: "for å spare plass i trafikken" },
  { subject: "En pensjonist", origin: "Fra Tromsø", action: "Måker snø med hårføner", context: "for å slippe å få vondt i ryggen" },
  { subject: "En hund", origin: "Fra Stavanger", action: "Går på surfing", context: "for å imponere nabotispa" },
  { subject: "En hund", origin: "Fra Stavanger", action: "Lærer seg å telle", context: "for å holde styr på godbitene sine" }
];
