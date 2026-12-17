"use client";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";

export default function UserMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

    // 메뉴 바깥 영역 클릭 시 자동으로 닫히도록 처리
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={menuRef} className="relative inline-block">
      <button onClick={() => setIsOpen(!isOpen)}>Menu</button>
      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-44 p-1.5 rounded-xl bg-surface/95 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.6)] z-50 flex flex-col gap-1"
        >
          <Link href="/profile">Profile</Link>
          <Link href="/settings">Settings</Link>
          <Link href="/logout">Logout</Link>
        </div>
      )}
    </div>
  );
}

