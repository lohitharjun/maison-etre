import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import Container from "./Container.jsx";
import Wordmark from "./Wordmark.jsx";
import SmartLink from "../ui/SmartLink.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Navbar({ links, cartCount = 0 }) {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  const accountHref = user ? "/account" : "/login";

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const iconBtn = "p-3 transition-opacity hover:opacity-60"; // 44px touch target

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ivory">
      <Container className="grid h-16 grid-cols-3 items-center md:h-20">
        {/* Left: hamburger on mobile, links on desktop */}
        <div className="flex items-center">
          <button
            className={`${iconBtn} -ml-3 md:hidden`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
          </button>
          <nav aria-label="Primary" className="hidden gap-8 text-sm md:flex">
            {links.slice(0, 3).map((l) => (
              <SmartLink key={l.label} href={l.href} className="transition-opacity hover:opacity-60">{l.label}</SmartLink>
            ))}
          </nav>
        </div>

        <div className="text-center">
          <Wordmark className="text-lg md:text-2xl" />
        </div>

        <div className="flex items-center justify-end gap-1 md:gap-3">
          <nav aria-label="Secondary" className="mr-4 hidden gap-8 text-sm lg:flex">
            {links.slice(3).map((l) => (
              <SmartLink key={l.label} href={l.href} className="transition-opacity hover:opacity-60">{l.label}</SmartLink>
            ))}
          </nav>
          <button className={`${iconBtn} hidden sm:block`} aria-label="Search"><Search size={20} strokeWidth={1.5} /></button>
          <SmartLink href={accountHref} className={`${iconBtn} hidden sm:block`} aria-label={user ? "Your account" : "Sign in"}><User size={20} strokeWidth={1.5} /></SmartLink>
          <SmartLink href="/cart" className={`${iconBtn} relative`} aria-label={`Shopping bag, ${cartCount} items`}>
            <ShoppingBag size={20} strokeWidth={1.5} />
            {cartCount > 0 && (
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] text-ivory">
                {cartCount}
              </span>
            )}
          </SmartLink>
        </div>
      </Container>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto bg-ivory transition-[opacity,visibility] duration-300 md:hidden ${open ? "visible opacity-100" : "invisible opacity-0"}`}
      >
        <Container as="nav" aria-label="Mobile" className="flex flex-col py-6">
          {links.map((l) => (
            <SmartLink key={l.label} href={l.href} onClick={() => setOpen(false)} className="border-b border-line py-5 font-display text-4xl font-light">
              {l.label}
            </SmartLink>
          ))}
          <div className="mt-8 flex gap-6 text-sm text-stone">
            <a href="#">Search</a>
            <SmartLink href={accountHref} onClick={() => setOpen(false)}>{user ? "Account" : "Sign in"}</SmartLink>
          </div>
        </Container>
      </div>
    </header>
  );
}
