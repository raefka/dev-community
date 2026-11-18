import { getDictionary, isLocale } from "@/lib/i18n/dictionaries";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import { DesktopNavLinks, MobileNavLinks } from "./navlinks";
import LogoutButton from "./logout-button";
import AdminLink from "./admin-link";

const Navbar = async ({ lang }: { lang: string }) => {
  if (!isLocale(lang)) {
    notFound();
  }

  const t = getDictionary(lang);

  const items = [
    { name: t.nav.home, link: `/${lang}` },
    { name: t.nav.events, link: `/${lang}/events` },
    { name: t.nav.projects, link: `/${lang}/projects` },
    { name: t.nav.chat, link: `/${lang}/chat` },
    { name: t.nav.cv, link: `/${lang}/cv` },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-200/70 bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link
          href={`/${lang}`}
          className="group flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 font-mono text-sm text-white shadow-sm shadow-blue-600/30 transition-transform duration-300 group-hover:-rotate-6">
            {"</>"}
          </span>
          Dev
          <span className="bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
            Hub
          </span>
        </Link>

        <div className="hidden flex-1 items-center justify-between ml-10 md:flex">
          <DesktopNavLinks items={items} />

          <div className="flex items-center space-x-3">
            <AdminLink lang={lang} />

            <LogoutButton lang={lang} />
          </div>
        </div>

        <div className="md:hidden">
          <Sheet>
            <SheetTrigger
              type="button"
              className="relative right-15 flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 active:scale-95"
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </SheetTrigger>

            <SheetContent side="right" className="w-[280px] sm:w-[350px]">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2 text-left text-2xl font-extrabold">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 font-mono text-sm text-white">
                    {"</>"}
                  </span>
                  Dev
                  <span className="bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
                    Hub
                  </span>
                </SheetTitle>
              </SheetHeader>

              <div className="mt-8 flex flex-col space-y-1">
                <MobileNavLinks items={items} />

                <div className="my-3 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

                <AdminLink lang={lang} />

                <LogoutButton lang={lang} />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
