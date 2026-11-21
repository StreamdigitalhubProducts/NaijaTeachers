import { createContext, useContext, useState, ReactNode } from "react";

const STORAGE_KEY = "naijateachers:lang";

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
    "hero.badge": "Verified Teachers · Supervised Lessons",
    "hero.heading1": "Quality Education,",
    "hero.heading2": "Built for Nigerian Families",
    "hero.subtext": "Live 1-on-1 lessons and self-paced video courses for Nigerian school subjects, taught by teachers whose documents we have reviewed — with parents able to watch every live session.",
    "hero.teacher.title": "I'm a Teacher",
    "hero.teacher.body": "Set your own hourly rate and weekly availability, teach live lessons online, publish video courses, and build a reputation from reviews by real families.",
    "hero.teacher.cta": "Start Teaching",
    "hero.parent.title": "I'm a Parent",
    "hero.parent.body": "Book verified tutors for your child, supervise sessions live, and track every lesson — so you always know exactly what your money is paying for.",
    "hero.parent.cta": "Enrol My Child",
    "hero.student.title": "I'm a Student",
    "hero.student.body": "Learn at your own pace or join live lessons with your teacher. Your parent sets up your account — just log in with your username and start learning.",
    "hero.student.cta": "Browse Courses",
    "section.problem.badge": "Why Parents Choose NaijaTeachers",
    "section.problem.heading": "You're Paying for Tutoring — But Do You Know What's Happening?",
    "section.problem.sub": "Private lessons are a big investment for any family. Too often, once a lesson starts, parents have no way to see it — and no way to get their money back if it goes badly.",
    "section.courses.badge": "Self-Paced Video Courses",
    "section.courses.heading": "Explore Available Courses",
    "section.courses.sub": "Video courses published by verified Nigerian teachers and reviewed by our team",
    "section.cta.heading": "Ready to Give Your Child the Best?",
    "section.cta.sub": "Create a free parent account, add your children, and book a lesson with a verified teacher in minutes.",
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
    "hero.badge": "Àwọn Olùkọ́ Tí A Ti Ṣàyẹ̀wò · Ẹ̀kọ́ Tí Òbí Ń Wò",
    "hero.heading1": "Ẹkọ Didára,",
    "hero.heading2": "Tí A Ṣe Fún Àwọn Ẹbí Nàìjíríà",
    "hero.subtext": "Ẹ̀kọ́ alààyè ọ̀kan-sí-ọ̀kan àti àwọn kọ́ọ̀sì fídíò fún àwọn ìwé ilé-ìwé Nàìjíríà, láti ọ̀dọ̀ àwọn olùkọ́ tí a ti ṣàyẹ̀wò ìwé wọn — àwọn òbí lè wo gbogbo ẹ̀kọ́ alààyè.",
    "hero.teacher.title": "Mo jẹ Olùkọ́",
    "hero.teacher.body": "Ṣètò owó wákàtí rẹ àti àkókò rẹ, kọ́ ẹ̀kọ́ alààyè lórí ayélujára, ṣe àtẹ̀jáde àwọn kọ́ọ̀sì fídíò, kí o sì kọ́ orúkọ rere láti ọ̀dọ̀ àwọn ẹbí.",
    "hero.teacher.cta": "Bẹ̀rẹ̀ Kíkọ",
    "hero.parent.title": "Mo jẹ Òbí",
    "hero.parent.body": "Ṣe ìpàdé àwọn olùkọ́ tí a ti ṣàyẹ̀wò fún ọmọ rẹ, wòran àwọn àpérò, kí o sì tọpasẹ̀ gbogbo ẹkọ.",
    "hero.parent.cta": "Forúkọsilẹ̀ Ọmọ Mi",
    "hero.student.title": "Mo jẹ Akẹ́kọ̀ọ́",
    "hero.student.body": "Kọ́ ní ìwọ̀n tirẹ tàbí darapọ̀ mọ́ ẹ̀kọ́ alààyè pẹ̀lú olùkọ́ rẹ. Òbí rẹ ló ń ṣètò àkáǹtì rẹ — wọlé kí o sì bẹ̀rẹ̀ kíkọ́.",
    "hero.student.cta": "Wòran Àwọn Kọ́ọ̀sì",
    "section.problem.badge": "Ìdí Tí Àwọn Òbí Fi Ń Yan NaijaTeachers",
    "section.problem.heading": "O Ń Sanwó Fún Ìkọ́nilẹ̀kọ́ — Ṣùgbọ́n Ṣé O Mọ Ohun Tí Ń Ṣẹlẹ̀?",
    "section.problem.sub": "Ẹ̀kọ́ àdáni ń ná ẹbí lówó púpọ̀. Nígbà púpọ̀, tí ẹ̀kọ́ bá ti bẹ̀rẹ̀, òbí kò ní ọ̀nà láti rí i — kò sì ní ọ̀nà láti gba owó padà tí kò bá dára.",
    "section.courses.badge": "Àwọn Kọ́ọ̀sì Fídíò",
    "section.courses.heading": "Ṣàwárí Àwọn Kọ́ọ̀sì Tó Wà",
    "section.courses.sub": "Àwọn kọ́ọ̀sì fídíò láti ọ̀dọ̀ àwọn olùkọ́ Nàìjíríà tí a ti ṣàyẹ̀wò",
    "section.cta.heading": "Ṣé O Ṣetán Láti Fun Ọmọ Rẹ ní Ohun Tó Dára Jù?",
    "section.cta.sub": "Ṣí àkáǹtì òbí lọ́fẹ̀ẹ́, fi àwọn ọmọ rẹ kún un, kí o sì ṣètò ẹ̀kọ́ pẹ̀lú olùkọ́ tí a ti ṣàyẹ̀wò.",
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
    "hero.badge": "Malamai da Aka Tantance · Darussa da Iyaye ke Kallo",
    "hero.heading1": "Ilimi na Inganci,",
    "hero.heading2": "An Gina shi don Iyalai na Najeriya",
    "hero.subtext": "Darussa kai tsaye na 1-da-1 da darussan bidiyo don darussan makaranta na Najeriya, daga malaman da muka duba takardunsu — iyaye na iya kallon kowane darasi kai tsaye.",
    "hero.teacher.title": "Ni Malami ne",
    "hero.teacher.body": "Saita kuɗin awa da lokutan da kake da su, koyar kai tsaye ta yanar gizo, buga darussan bidiyo, kuma gina suna daga ra'ayoyin iyalai.",
    "hero.teacher.cta": "Fara Koyarwa",
    "hero.parent.title": "Ni Iyaye ne",
    "hero.parent.body": "Yi wa ɗanku kwangilar malamai da aka tabbatar, kula da darussan kai tsaye, kuma lura da kowane darasi.",
    "hero.parent.cta": "Yi Rajista na Yarana",
    "hero.student.title": "Ni Ɗalibi ne",
    "hero.student.body": "Koya a lokacinka ko shiga darasi kai tsaye tare da malaminka. Iyayenka ne ke buɗe maka asusu — shiga ka fara koyo.",
    "hero.student.cta": "Duba Darussa",
    "section.problem.badge": "Dalilin da Iyaye ke Zaɓar NaijaTeachers",
    "section.problem.heading": "Kuna Biyan Kuɗin Koyarwa — Amma Kun San Abin da ke Faruwa?",
    "section.problem.sub": "Darussa na musamman suna da tsada ga iyali. Sau da yawa, da zarar darasi ya fara, iyaye ba sa iya ganinsa — kuma ba sa iya dawo da kuɗinsu idan bai yi kyau ba.",
    "section.courses.badge": "Darussan Bidiyo",
    "section.courses.heading": "Bincika Darussan da Ake Samu",
    "section.courses.sub": "Darussan bidiyo daga malaman Najeriya da aka tantance",
    "section.cta.heading": "Kun Shirya don Ba Yaranku Mafi Kyau?",
    "section.cta.sub": "Buɗe asusun iyaye kyauta, ƙara yaranku, kuma ku tsara darasi tare da malamin da aka tantance.",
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
    "hero.badge": "Ndị Nkụzi Anyị Nyochara · Nne na Nna Na-ele Ọmụmụ",
    "hero.heading1": "Ọzụzụ Dị Mma,",
    "hero.heading2": "Wuru maka Ezinụlọ Naịjirịa",
    "hero.subtext": "Nkụzi dị ndụ nke 1-na-1 na ihe ọmụmụ vidiyo maka isiokwu ụlọ akwụkwọ Naịjirịa, site n'aka ndị nkụzi anyị nyochara akwụkwọ ha — nne na nna nwere ike ilele nkụzi ọ bụla dị ndụ.",
    "hero.teacher.title": "Abụ m Onye Nkụzi",
    "hero.teacher.body": "Họrọ ego gị kwa awa na oge ị nọ, kụzie ndụ n'ịntanetị, bipụta ihe ọmụmụ vidiyo, ma wuo aha site n'echiche ezinụlọ.",
    "hero.teacher.cta": "Bido Ikụzi",
    "hero.parent.title": "Abụ m Nne/Nna",
    "hero.parent.body": "Họọ ndị nkụzi enyere ikike maka nwa gị, lee oge ha dị ndụ, soro ihe ọ bụla ọ mụtara — ka ị maara ihe ego gị na-arụ ọrụ ya.",
    "hero.parent.cta": "Debanye Aha Nwa m",
    "hero.student.title": "Abụ m Ọ̀mụ̀mụ̀",
    "hero.student.body": "Mụta n'oge gị ma ọ bụ soro onye nkụzi gị mụta ndụ. Nne/nna gị na-edozi akaụntụ gị — banye ma bido ịmụta.",
    "hero.student.cta": "Lelee Ihe Ọmụmụ",
    "section.problem.badge": "Ihe Mere Nne na Nna Ji Họrọ NaijaTeachers",
    "section.problem.heading": "Ị Na-akwụ Ọnụ ahịa Nkụzi — Ma Ị Maara Ihe Ọ Na-eme?",
    "section.problem.sub": "Nkụzi nkeonwe na-eri ezinụlọ ego. Ọtụtụ mgbe, ozugbo nkụzi malitere, nne na nna enweghị ụzọ ịhụ ya — enweghịkwa ụzọ inweta ego ha azụ ma ọ bụrụ na ọ dịghị mma.",
    "section.courses.badge": "Ihe Ọmụmụ Vidiyo",
    "section.courses.heading": "Chọpụta Ihe Ọmụmụ Dị Ugbu a",
    "section.courses.sub": "Ihe ọmụmụ vidiyo sitere n'aka ndị nkụzi Naịjirịa anyị nyochara",
    "section.cta.heading": "Ị Dị Njikere Inye Nwa Gị Ihe Kachasị Mma?",
    "section.cta.sub": "Mepee akaụntụ nne/nna n'efu, tinye ụmụ gị, ma hazie nkụzi na onye nkụzi anyị nyochara.",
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
  const [lang, setLangState] = useState<LangCode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as LangCode | null;
      return saved && saved in T ? saved : "en";
    } catch { return "en"; }
  });
  const setLang = (l: LangCode) => {
    setLangState(l);
    try { localStorage.setItem(STORAGE_KEY, l); } catch { /* storage unavailable: choice lasts for this visit */ }
  };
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
