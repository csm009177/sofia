import Link from "next/link";
import Logo from "../Logo";
import UserMenu from "@/lib/auth/userMenu";
import DarkMode from "../darkMode/DarkMode";
import LanguageToggle from "../language/LanguageToggle";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 bg-surface/80 backdrop-blur-md border-b border-border flex justify-between p-4">
      <Logo name="Sofia" />

      <nav className="flex items-center justify-between">
        <ul className="flex space-x-4">
          <li>
            <Link href="/about" className="px-2 py-1 rounded">
              About
            </Link>
          </li>
          <li>
            <Link href="/contact" className="px-2 py-1 rounded">
              Contact
            </Link>
          </li>
        </ul>
      </nav>

      <nav className="flex items-center justify-between">
        <DarkMode />
        <LanguageToggle />
        <UserMenu />
      </nav>
    </header>
  );
}
