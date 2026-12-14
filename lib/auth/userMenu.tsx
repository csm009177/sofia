"use client";
import Link from "next/link";
import { useState } from "react";

export default function UserMenu() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setIsOpen(!isOpen)}>Toggle Menu</button>
    </div>
  );
}