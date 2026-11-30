import { Suspense } from "react";
import Link from "next/link";
import { AccountNav } from "@/components/AccountNav";
import { MissSync } from "@/components/MissSync";
import { MobileNav } from "@/components/MobileNav";
import { getCurrentUser } from "@/lib/session";

async function SignedInMissSync() {
  const user = await getCurrentUser();
  if (!user) return null;
  return <MissSync />;
}

const links = [
  { href: "/learn", label: "Learn" },
  { href: "/practice", label: "Practice" },
  { href: "/reference", label: "Resources" },
  { href: "/suggestions", label: "Suggestions" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link href="/" className="brand-mark">
          <span className="brand-mark__ru">Русский</span>
          <span className="brand-mark__en"> Trainer</span>
        </Link>
        <Suspense fallback={null}>
          <SignedInMissSync />
        </Suspense>
        <MobileNav>
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="site-nav__link">
              {link.label}
            </Link>
          ))}
          <Suspense
            fallback={
              <Link href="/login" className="site-nav__link">
                Login
              </Link>
            }
          >
            <AccountNav />
          </Suspense>
        </MobileNav>
      </div>
    </header>
  );
}
