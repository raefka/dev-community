"use client";

import { useRouter } from "next/navigation";
import { logout } from "@/lib/api";
import { useUserStore } from "@/store/userStore";

export default function LogoutButton({
  lang,
  label,
  className,
}: {
  lang: string;
  label: string;
  className?: string;
}) {
  const router = useRouter();
  const isAuthenticated = useUserStore((s) => !!s.user);

  if (!isAuthenticated) return null;

  const handleLogout = async () => {
    await logout();
    router.push(`/${lang}/login`);
  };

  return (
    <button type="button" onClick={handleLogout} className={className}>
      {label}
    </button>
  );
}
