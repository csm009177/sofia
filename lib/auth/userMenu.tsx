"use client";
import Link from "next/link";
import { useState } from "react";

export default function UserMenu() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button onClick={() => setIsOpen(!isOpen)}>Toggle Menu</button>
    </>
  );
}