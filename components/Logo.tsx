import Link from "next/link";

export default function Logo({ name }: { name: string }) {
  return (
    <Link
      href="/"
      className="backlight-hover flex items-center gap-2 px-2 py-1 rounded-lg"
    >
      <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
        {name}
      </span>
    </Link>
  );
}
