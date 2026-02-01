"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const navLink = (href: string, label: string) => {
    const active = pathname === href;
    return (
      <li className="nav-item">
        <Link
          href={href}
          className={"nav-link text-white " + (active ? "active fw-bold" : "")}
          onClick={() => setOpen(false)}
        >
          {label}
        </Link>
      </li>
    );
  };

  return (
    <aside className="sidebar bg-primary text-white d-flex flex-column p-3">
      <div className="d-flex align-items-center mb-3">
        <Link href="/" className="navbar-brand text-white fs-5 fw-bold">
          ParkirApp
        </Link>

        <button
          className="btn btn-sm btn-outline-light ms-auto d-lg-none btn-icon"
          onClick={() => setOpen((s) => !s)}
          aria-expanded={!open}
          aria-label="Toggle sidebar"
        >
          ☰
        </button>
      </div>

n      <nav className={open ? "d-block" : "d-none d-lg-block"}>
        <ul className="nav nav-pills flex-column mb-auto">
          {navLink("/", "Home")}
          {navLink("/admin", "Admin")}
          {navLink("/owner", "Owner")}
          {navLink("/petugas", "Petugas")}
        </ul>

n        <hr className="text-white-50" />

n        <ul className="nav flex-column mb-0">
          {navLink("/login", "Login")}
        </ul>
      </nav>
    </aside>
  );
}
