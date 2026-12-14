import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { dashboardPath, getSessionUser, signOut } from "../../lib/apiClient";
import { Button } from "./ui/button";
import { GraduationCap, ChevronDown, CheckCircle, Menu, X } from "lucide-react";
import { useLanguage, LANGUAGES, LangCode } from "../context/LanguageContext";

export default function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const [langOpen, setLangOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const user = getSessionUser();
  const logout = async () => { await signOut(); navigate("/"); };

  const pathname = location.pathname;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const currentLang = LANGUAGES.find(l => l.code === lang) || LANGUAGES[0];

  const navLinks = [
    { to: "/courses", label: t("nav.courses") || "Courses", active: pathname === "/courses" || pathname.startsWith("/course/") },
    { to: "/find-teachers", label: t("nav.findTeachers") || "Find Teachers", active: pathname === "/find-teachers" || pathname.startsWith("/teacher/") },
    { to: "/about", label: t("nav.about") || "About", active: pathname === "/about" },
  ];

  return (
    <header className="border-b sticky top-0 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 z-50 shadow-xs">
      <div className="container mx-auto px-4 py-3.5 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
          <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center group-hover:bg-green-200 transition-colors">
            <GraduationCap className="h-5 w-5 text-green-700" />
          </div>
          <span className="text-xl font-bold text-green-800 tracking-tight">NaijaTeachers</span>
        </Link>

        {/* Desktop Primary Nav Menu */}
        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={`text-sm transition-colors font-medium relative py-1 ${
                link.active
                  ? "text-green-700 font-semibold"
                  : "text-gray-700 hover:text-green-600"
              }`}
            >
              {link.label}
              {link.active && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-600 rounded-full" />
              )}
            </Link>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden sm:flex items-center gap-2.5">
          {/* Language Switcher */}
          <div className="relative" ref={langRef}>
            <button
              onClick={() => setLangOpen(o => !o)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-medium text-gray-700 transition-colors cursor-pointer"
            >
              <span className="text-sm leading-none">{currentLang.flag}</span>
              <span>{currentLang.nativeName}</span>
              <ChevronDown className={`h-3 w-3 text-gray-400 transition-transform ${langOpen ? "rotate-180" : ""}`} />
            </button>
            {langOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-44 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden">
                {LANGUAGES.map(l => (
                  <button
                    key={l.code}
                    onClick={() => { setLang(l.code as LangCode); setLangOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs hover:bg-gray-50 transition-colors text-left cursor-pointer
                      ${l.code === lang ? "bg-green-50 text-green-700 font-semibold" : "text-gray-700"}`}
                  >
                    <span className="text-base">{l.flag}</span>
                    <div>
                      <p className="font-medium leading-tight">{l.nativeName}</p>
                      {l.nativeName !== l.label && (
                        <p className="text-[10px] text-gray-400 leading-tight">{l.label}</p>
                      )}
                    </div>
                    {l.code === lang && <CheckCircle className="h-3.5 w-3.5 text-green-600 ml-auto" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {user ? (
            <>
              <Button variant="outline" size="sm" onClick={logout}>Logout</Button>
              <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" asChild>
                <Link to={dashboardPath(user.role)}>My Dashboard</Link>
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" asChild>
                <Link to="/login">{t("nav.login") || "Login"}</Link>
              </Button>
              <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" asChild>
                <Link to="/register">{t("nav.getStarted") || "Get Started"}</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setMobileMenuOpen(prev => !prev)}
            aria-label="Toggle navigation menu"
            className="p-1.5 h-9 w-9 text-gray-700 hover:bg-gray-100"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-3 shadow-lg">
          <div className="flex flex-col space-y-2">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  link.active
                    ? "bg-green-50 text-green-700 font-semibold"
                    : "text-gray-700 hover:bg-gray-50 hover:text-green-600"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
            <div className="flex items-center justify-between py-1">
              <span className="text-xs text-gray-500 font-medium">Select Language:</span>
              <div className="flex gap-1">
                {LANGUAGES.map(l => (
                  <button
                    key={l.code}
                    onClick={() => setLang(l.code as LangCode)}
                    className={`px-2 py-1 rounded text-xs font-medium border ${
                      l.code === lang
                        ? "bg-green-600 text-white border-green-600"
                        : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    {l.flag} {l.nativeName.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {user ? (
                <>
                  <Button variant="outline" size="sm" className="w-full" onClick={logout}>Logout</Button>
                  <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white w-full" asChild>
                    <Link to={dashboardPath(user.role)}>My Dashboard</Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" size="sm" asChild className="w-full">
                    <Link to="/login">{t("nav.login") || "Login"}</Link>
                  </Button>
                  <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white w-full" asChild>
                    <Link to="/register">{t("nav.getStarted") || "Register"}</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
