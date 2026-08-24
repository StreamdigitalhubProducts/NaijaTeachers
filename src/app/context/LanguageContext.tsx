import { createContext, useContext, useState, ReactNode } from "react";

export type LangCode = "en" | "yo" | "ha" | "ig";

export const LANGUAGES: { code: LangCode; label: string; nativeName: string; flag: string }[] = [
  { code: "en", label: "English",  nativeName: "English", flag: "🇬🇧" },
  { code: "yo", label: "Yoruba",   nativeName: "Yorùbá",  flag: "🇳🇬" },
  { code: "ha", label: "Hausa",    nativeName: "Hausa",   flag: "🇳🇬" },
  { code: "ig", label: "Igbo",     nativeName: "Igbo",    flag: "🇳🇬" },
];

export type TranslationKey =
  // Nav
  | "nav.courses" | "nav.findTeachers" | "nav.about" | "nav.login" | "nav.getStarted"
  // Hero
  | "hero.badge" | "hero.heading1" | "hero.heading2" | "hero.subtext"
  | "hero.teacher.title" | "hero.teacher.body" | "hero.teacher.cta"
  | "hero.parent.title" | "hero.parent.body" | "hero.parent.cta"
  | "hero.student.title" | "hero.student.body" | "hero.student.cta"
  // Sections
  | "section.problem.badge" | "section.problem.heading" | "section.problem.sub"
  | "section.courses.badge" | "section.courses.heading" | "section.courses.sub"
  | "section.cta.heading" | "section.cta.sub"
  | "section.cta.parent" | "section.cta.teacher" | "section.cta.explore"
  // Footer
  | "footer.forTeachers" | "footer.forParents" | "footer.company"
  // About
  | "about.mission.title" | "about.vision.title" | "about.values.title"
  // Register
  | "register.parent.title" | "register.teacher.title"
  // Login
  | "login.welcome" | "login.cta";

type Translations = Record<TranslationKey, string>;
type AllTranslations = Record<LangCode, Translations>;

const T: AllTranslations = {
  en: {
    "nav.courses": "Courses",
    "nav.findTeachers": "Find Teachers",
    "nav.about": "About",
    "nav.login": "Login",
    "nav.getStarted": "Get Started",
    "hero.badge": "Nigeria's Verified Education Marketplace",
    "hero.heading1": "Quality Education,",
    "hero.heading2": "Built for Nigerian Families",
    "hero.subtext": "Live 1-on-1 tutoring and structured video courses — all aligned to the Nigerian curriculum, taught by verified teachers, supervised by parents.",
    "hero.teacher.title": "I'm a Teacher",
    "hero.teacher.body": "Earn ₦50,000–₦200,000/month teaching what you love. Set your own schedule, publish courses, and build a reputation that outlasts any classroom.",
    "hero.teacher.cta": "Start Teaching",
    "hero.parent.title": "I'm a Parent",
    "hero.parent.body": "Book verified tutors for your child, supervise sessions live, and track every lesson — so you always know exactly what your money is paying for.",
    "hero.parent.cta": "Enrol My Child",
    "hero.student.title": "I'm a Student",
    "hero.student.body": "Learn at your own pace or join live sessions with top teachers. Your parent sets up your account — just log in and start learning today.",
    "hero.student.cta": "Browse Courses",
    "section.problem.badge": "A Problem No Other Platform Has Solved",
    "section.problem.heading": "You're Paying for Tutoring — But Do You Know What's Happening?",
    "section.problem.sub": "Nigerian parents spend ₦50,000–₦300,000 per term on private tutors. But on every other platform — and with every home tutor — once the session starts, parents are completely locked out.",
    "section.courses.badge": "Self-Paced · NERDC Aligned",
    "section.courses.heading": "Explore Available Courses",
    "section.courses.sub": "Top-rated courses taught by verified Nigerian teachers",
    "section.cta.heading": "Ready to Give Your Child the Best?",
    "section.cta.sub": "Join hundreds of Nigerian families already using NaijaTeachers to connect with qualified, verified, accountable teachers.",
    "section.cta.parent": "Register as Parent",
    "section.cta.teacher": "Join as Teacher",
    "section.cta.explore": "Explore Courses",
    "footer.forTeachers": "For Teachers",
    "footer.forParents": "For Parents",
    "footer.company": "Company",
    "about.mission.title": "Our Mission",
    "about.vision.title": "Our Vision",
    "about.values.title": "Our Core Values",
    "register.parent.title": "Parent / Guardian",
    "register.teacher.title": "Teacher",
    "login.welcome": "Welcome Back",
    "login.cta": "Log In",
  },

  yo: {
    "nav.courses": "Ẹkọ",
    "nav.findTeachers": "Wa Olùkọ́",
    "nav.about": "Nípa Wa",
    "nav.login": "Wọlé",
    "nav.getStarted": "Bẹ̀rẹ̀ Bayi",
    "hero.badge": "Ọjà Ẹkọ Tí Ó Jẹrìí Ní Nàìjíríà",
    "hero.heading1": "Ẹkọ Didára,",
    "hero.heading2": "Tí A Ṣe Fún Àwọn Ẹbí Nàìjíríà",
    "hero.subtext": "Ìkọ́nilẹ̀kọ́ tí ó lára tí a ṣe àti àwọn kọ́ọ̀sì fídíò tí a ṣètò — gbogbo rẹ̀ báramu èdè ẹkọ́ Nàìjíríà, tí àwọn olùkọ́ tí a ti ṣàyẹ̀wò kọ.",
    "hero.teacher.title": "Mo jẹ Olùkọ́",
    "hero.teacher.body": "Jèrè ₦50,000–₦200,000/osù nípa kíkọ ohun tí o fẹ́. Ṣètò àkókò rẹ, ṣe àtẹ̀jáde àwọn kọ́ọ̀sì, kí o sì kọ́ orúkọ rere.",
    "hero.teacher.cta": "Bẹ̀rẹ̀ Kíkọ",
    "hero.parent.title": "Mo jẹ Òbí",
    "hero.parent.body": "Ṣe ìpàdé àwọn olùkọ́ tí a ti ṣàyẹ̀wò fún ọmọ rẹ, wòran àwọn àpérò, kí o sì tọpasẹ̀ gbogbo ẹkọ.",
    "hero.parent.cta": "Forúkọsilẹ̀ Ọmọ Mi",
    "hero.student.title": "Mo jẹ Akẹ́kọ̀ọ́",
    "hero.student.body": "Kọ́ ni ìmúrasílẹ̀ tirẹ tàbí darapọ̀ mọ́ àwọn àpérò alààyè. Òbí rẹ ṣètò àkáǹtì rẹ — wọlé kí o sì bẹ̀rẹ̀ kíkọ́ lónìí.",
    "hero.student.cta": "Wòran Àwọn Kọ́ọ̀sì",
    "section.problem.badge": "Ìṣòro Tí Kò Sí Pẹ̀pẹ̀ Mìíràn Tí Ó Ti Yanjú",
    "section.problem.heading": "O Ń Sanwó Fún Ìkọ́nilẹ̀kọ́ — Ṣùgbọ́n Ṣé O Mọ Ohun Tí Ń Ṣẹlẹ̀?",
    "section.problem.sub": "Àwọn òbí Nàìjíríà na ₦50,000–₦300,000 ní ìgbà kọ̀ọ̀kan sí àwọn olùkọ́ àdáni. Ṣùgbọ́n lórí gbogbo pẹ̀pẹ̀ míràn, ní kété tí àpérò bá bẹ̀rẹ̀, àwọn òbí ti di òfin.",
    "section.courses.badge": "Ìmúrasílẹ̀ Tirẹ · Báramu Àkópọ̀ NERDC",
    "section.courses.heading": "Ṣàwárí Àwọn Kọ́ọ̀sì Tó Wà",
    "section.courses.sub": "Àwọn kọ́ọ̀sì tí a ṣà fún tí àwọn olùkọ́ Nàìjíríà tí a ti ṣàyẹ̀wò kọ",
    "section.cta.heading": "Ṣé O Ṣetán Láti Fun Ọmọ Rẹ ní Ohun Tó Dára Jù?",
    "section.cta.sub": "Darapọ̀ mọ́ àwọn ẹbí Nàìjíríà tí wọn ti ń lo NaijaTeachers.",
    "section.cta.parent": "Forúkọsilẹ̀ Gẹ́gẹ́ bí Òbí",
    "section.cta.teacher": "Darapọ̀ Gẹ́gẹ́ bí Olùkọ́",
    "section.cta.explore": "Ṣàwárí Àwọn Kọ́ọ̀sì",
    "footer.forTeachers": "Fún Àwọn Olùkọ́",
    "footer.forParents": "Fún Àwọn Òbí",
    "footer.company": "Àjọ",
    "about.mission.title": "Ìdí Wa",
    "about.vision.title": "Àgbékalẹ̀ Wa",
    "about.values.title": "Àwọn Iye Wa",
    "register.parent.title": "Òbí / Aládàánù",
    "register.teacher.title": "Olùkọ́",
    "login.welcome": "Ẹ Káàbọ̀ Padà",
    "login.cta": "Wọlé",
  },

  ha: {
    "nav.courses": "Darussa",
    "nav.findTeachers": "Nemi Malamai",
    "nav.about": "Game da Mu",
    "nav.login": "Shiga",
    "nav.getStarted": "Fara Yanzu",
    "hero.badge": "Kasuwar Ilimi Mai Tabbatarwa a Najeriya",
    "hero.heading1": "Ilimi na Inganci,",
    "hero.heading2": "An Gina shi don Iyalai na Najeriya",
    "hero.subtext": "Koyarwa ta 1-da-1 da darussa na bidiyo — dukkansu sun dace da tsarin karatu na Najeriya, malaman da aka tabbatar, iyaye suna kula.",
    "hero.teacher.title": "Ni Malami ne",
    "hero.teacher.body": "Samu ₦50,000–₦200,000/wata ta koyar da abin da kake so. Saita jadawalin ka, buga darussa, kuma gina suna mai ɗorewa.",
    "hero.teacher.cta": "Fara Koyarwa",
    "hero.parent.title": "Ni Iyaye ne",
    "hero.parent.body": "Yi wa ɗanku kwangilar malamai da aka tabbatar, kula da darussan kai tsaye, kuma lura da kowane darasi.",
    "hero.parent.cta": "Yi Rajista na Yarana",
    "hero.student.title": "Ni Ɗalibi ne",
    "hero.student.body": "Koya cikin saurinku ko shiga darussa masu rai tare da manyan malamai. Iyayenka za su saita asusunka — kawai shiga ka fara koyo yau.",
    "hero.student.cta": "Duba Darussa",
    "section.problem.badge": "Matsala da Babu Wata Platform da Ta Warware",
    "section.problem.heading": "Kuna Biyan Kuɗin Koyarwa — Amma Kun San Abin da ke Faruwa?",
    "section.problem.sub": "Iyayen Najeriya suna kashewa ₦50,000–₦300,000 a kowane lokaci akan malamai masu zaman kansu. Amma a kowace platform — da kowane malami a gida — da zarar darasi ya fara, iyaye sun kafe gaba ɗaya.",
    "section.courses.badge": "Koyarwa da Sauri Naku · Daidai da NERDC",
    "section.courses.heading": "Bincika Darussan da Ake Samu",
    "section.courses.sub": "Darussa mafi ƙima da malamai na Najeriya da aka tabbatar suka koyar",
    "section.cta.heading": "Kun Shirya don Ba Yaranku Mafi Kyau?",
    "section.cta.sub": "Ku shiga ɗaruruwan iyalai na Najeriya da suke amfani da NaijaTeachers.",
    "section.cta.parent": "Yi Rajista a matsayin Iyaye",
    "section.cta.teacher": "Shiga a matsayin Malami",
    "section.cta.explore": "Bincika Darussa",
    "footer.forTeachers": "Ga Malamai",
    "footer.forParents": "Ga Iyaye",
    "footer.company": "Kamfani",
    "about.mission.title": "Manufarmu",
    "about.vision.title": "Hangen Nesanmu",
    "about.values.title": "Dabi'unmu na Asali",
    "register.parent.title": "Iyaye / Mai Kula",
    "register.teacher.title": "Malami",
    "login.welcome": "Barka da Dawowar",
    "login.cta": "Shiga",
  },

  ig: {
    "nav.courses": "Ihe Ọmụmụ",
    "nav.findTeachers": "Chọọ Ndị Nkụzi",
    "nav.about": "Banyere Anyị",
    "nav.login": "Banye",
    "nav.getStarted": "Bido Ugbu a",
    "hero.badge": "Ahịa Ọzụzụ Nke Anaghị Agha n'ime Naịjirịa",
    "hero.heading1": "Ọzụzụ Dị Mma,",
    "hero.heading2": "Wuru maka Ezinụlọ Naịjirịa",
    "hero.subtext": "Nkụzi dị ndụ nke 1-na-1 na ihe ọmụmụ vidiyo ndekọ — nke ọ bụla dabara n'ụzọ Naịjirịa, ndị nkụzi enyere ikike, ndị nne na nna na-eleba anya.",
    "hero.teacher.title": "Abụ m Onye Nkụzi",
    "hero.teacher.body": "Nweta ₦50,000–₦200,000/ọnwa n'ịkụzi ihe ị hụrụ n'anya. Hie usoro oge gị, bipụta ihe ọmụmụ, wuo aha.",
    "hero.teacher.cta": "Bido Ikụzi",
    "hero.parent.title": "Abụ m Nne/Nna",
    "hero.parent.body": "Họọ ndị nkụzi enyere ikike maka nwa gị, lee oge ha dị ndụ, soro ihe ọ bụla ọ mụtara — ka ị maara ihe ego gị na-arụ ọrụ ya.",
    "hero.parent.cta": "Debanye Aha Nwa m",
    "hero.student.title": "Abụ m Ọ̀mụ̀mụ̀",
    "hero.student.body": "Mụta n'oge gị ma ọ bụ soro ihe ọmụmụ dị ndụ na ndị nkụzi kacha mma. Nne/nna gị ga-edozi akaụntụ gị — banye ma bido ịmụta taa.",
    "hero.student.cta": "Lelee Ihe Ọmụmụ",
    "section.problem.badge": "Nsogbu Nke Ọ Bụla Ọzọ Platform Emeghị Ihe Maka Ya",
    "section.problem.heading": "Ị Na-akwụ Ọnụ ahịa Nkụzi — Ma Ị Maara Ihe Ọ Na-eme?",
    "section.problem.sub": "Ndị nne na nna Naịjirịa na-eri ₦50,000–₦300,000 kwa oge maka ndị nkụzi nkeonwe. Ma n'ụlọ ọrụ ọ bụla ọzọ — mgbe oge ọzụzụ amalitere, a machibidoro ndị nne na nna n'ime ya.",
    "section.courses.badge": "Oge Gị · Dabara n'NERDC",
    "section.courses.heading": "Chọpụta Ihe Ọmụmụ Dị Ugbu a",
    "section.courses.sub": "Ihe ọmụmụ kacha mma nke ndị nkụzi Naịjirịa enyere ikike kụziri",
    "section.cta.heading": "Ị Dị Njikere Inye Nwa Gị Ihe Kachasị Mma?",
    "section.cta.sub": "Soro ọtụtụ ezinụlọ Naịjirịa na-eji NaijaTeachers.",
    "section.cta.parent": "Debanye Aha dị ka Nne/Nna",
    "section.cta.teacher": "Soro dị ka Onye Nkụzi",
    "section.cta.explore": "Chọpụta Ihe Ọmụmụ",
    "footer.forTeachers": "Maka Ndị Nkụzi",
    "footer.forParents": "Maka Ndị Nne na Nna",
    "footer.company": "Ụlọ Ọrụ",
    "about.mission.title": "Ọrụ Anyị",
    "about.vision.title": "Echiche Anyị",
    "about.values.title": "Ụkpụrụ Anyị Ndị Dị Mkpa",
    "register.parent.title": "Nne/Nna / Onye Nlekọta",
    "register.teacher.title": "Onye Nkụzi",
    "login.welcome": "Nnọọ Laghachi",
    "login.cta": "Banye",
  },
};

type LanguageContextType = {
  lang: LangCode;
  setLang: (l: LangCode) => void;
  t: (key: TranslationKey) => string;
};

const LanguageContext = createContext<LanguageContextType>({
  lang: "en",
  setLang: () => {},
  t: (key) => T.en[key],
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<LangCode>("en");
  const t = (key: TranslationKey) => T[lang][key] ?? T.en[key];
  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
