"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, ShieldCheck } from "lucide-react";

import { logout } from "@/lib/api";
import { useLocale } from "@/lib/i18n/locale-provider";
import { useUserStore } from "@/store/userStore";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Image from "next/image";

export default function LogoutButton({
  lang,
}: {
  lang: string;
}) {
  const router = useRouter();
  const { t } = useLocale();

  const user = useUserStore((state) => state.user);

  if (!user) return null;

  const handleLogout = async () => {
    try {
      await logout();

      router.push(`/${lang}/login`);
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button
          variant="ghost"
          className="h-10 w-10 rounded-full p-0 hover:bg-slate-100"
          aria-label="Open user menu"
        >
          <Image src={user.image || "/icons/avatar.jpg"} alt="User Avatar" width={40} height={40} className="rounded-full" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-52 rounded-xl p-2"
      >
        <div className="px-2 py-2">
          <p className="truncate text-sm font-semibold text-slate-900">
            {user.name || "User"}
          </p>

          {user.email && (
            <p className="truncate text-xs text-slate-500">
              {user.email}
            </p>
          )}
        </div>

        <DropdownMenuSeparator />

        {user.role === "ADMIN" && (
          <>
            <DropdownMenuItem className="cursor-pointer rounded-lg">
              <Link
                href={`/${lang}/admin`}
                className="flex w-full items-center"
              >
                <ShieldCheck className="mr-2 h-4 w-4" />
                <span>{t.nav.admin}</span>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuSeparator />
          </>
        )}

        <DropdownMenuItem
          onClick={handleLogout}
          className="cursor-pointer rounded-lg text-red-600 focus:bg-red-50 focus:text-red-600"
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}