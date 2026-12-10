"use client";
import Link from "next/link";

export default function UserMenu() {
  
  if (!user) {
    return (
      <Link className="flex items-center justify-between" href="/login">
        login
      </Link>
    );
  }
  return <> </>;
}
