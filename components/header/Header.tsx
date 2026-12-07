import Link from "next/link";
import Logo from "../Logo";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700">
        <Logo name="Sofia" />
        <nav className="flex items-center justify-between p-4">
            <ul className="flex space-x-4">
                <li><Link href="/about">About</Link></li>
                <li><Link href="/contact">Contact</Link></li>
            </ul>
        </nav>

    </header>
  )
}