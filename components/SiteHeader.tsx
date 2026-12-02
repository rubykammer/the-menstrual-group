"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import {
  aboutLink,
  isNavGroup,
  mainNav,
  proLink,
  type NavGroup,
  type NavLink,
} from "@/lib/site";
import { Avatar } from "./Avatar";
import { BagButton } from "./BagButton";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { PROFILE_UPDATED, refreshMe, useMe } from "./useMe";

export { PROFILE_UPDATED };

// Only admins see the Admin link (others go to /admin/login by URL).
const adminLink = { href: "/admin", label: "Admin" };
// The Admin link is hidden for now; admins reach the dashboard at /admin by
// URL. Set this to true to show it again.
const showAdminLink = false;

const pill =
  "rounded-full px-2.5 py-2 font-bold xl:px-4 whitespace-nowrap transition-colors duration-200 hover:bg-peach hover:text-primary-strong aria-[current=page]:bg-peach aria-[current=page]:text-primary-strong";
// 40px on phones so the logo and three buttons fit a 360px screen
// 36px below 400px wide, so the logo and four buttons fit a 375px phone
const iconButton =
  "flex size-9 shrink-0 items-center justify-center rounded-full transition-colors duration-200 hover:bg-peach hover:text-primary-strong aria-[current=page]:bg-peach aria-[current=page]:text-primary-strong min-[400px]:size-10 sm:size-11";

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  // Which header dropdown is open, by group id
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const groupButtons = useRef<Record<string, HTMLButtonElement | null>>({});
  const groupItems = useRef<Record<string, HTMLLIElement | null>>({});
  const me = useMe();

  // Pages are the same for everyone, so ask who's signed in to show their
  // photo on the account button. Again after moving page (signing in or out
  // changes the page) and after the profile is saved.
  useEffect(() => {
    refreshMe();
    window.addEventListener(PROFILE_UPDATED, refreshMe);
    return () => window.removeEventListener(PROFILE_UPDATED, refreshMe);
  }, [pathname]);

  // Close both menus when the page changes
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
    setOpenGroup(null);
  }

  useEffect(() => {
    if (!menuOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  useEffect(() => {
    if (!openGroup) return;
    const group = openGroup;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenGroup(null);
        groupButtons.current[group]?.focus();
      }
    }
    function closeOnOutside(event: Event) {
      if (!groupItems.current[group]?.contains(event.target as Node)) {
        setOpenGroup(null);
      }
    }
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("focusin", closeOnOutside);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("focusin", closeOnOutside);
    };
  }, [openGroup]);

  function isCurrent(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }
  const mainLink = (link: NavLink) => (
    <li key={link.href}>
      <Link
        href={link.href}
        aria-current={isCurrent(link.href) ? "page" : undefined}
        className={pill}
      >
        {link.label}
      </Link>
    </li>
  );

  const mobileLink = (link: NavLink) => (
    <li key={link.href}>
      <Link
        href={link.href}
        aria-current={isCurrent(link.href) ? "page" : undefined}
        onClick={() => setMenuOpen(false)}
        className="block rounded-2xl px-4 py-3 text-lg font-bold transition-colors duration-200 hover:bg-peach aria-[current=page]:bg-peach aria-[current=page]:text-primary-strong"
      >
        {link.label}
      </Link>
    </li>
  );

  const groupMenu = (group: NavGroup) => {
    const open = openGroup === group.id;
    const current = group.links.some((link) => isCurrent(link.href));
    const menuId = `${group.id}-menu`;
    return (
      <li
        key={group.id}
        ref={(node) => {
          groupItems.current[group.id] = node;
        }}
        className="relative"
      >
        <button
          ref={(node) => {
            groupButtons.current[group.id] = node;
          }}
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          data-current={current || undefined}
          onClick={() => setOpenGroup(open ? null : group.id)}
          className={`${pill} flex cursor-pointer items-center gap-1 data-current:bg-peach data-current:text-primary-strong`}
        >
          {group.label}
          <svg
            viewBox="0 0 24 24"
            className={`size-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
        <ul
          id={menuId}
          hidden={!open}
          className="animate-toast-in absolute top-full left-0 mt-2 w-56 rounded-2xl border border-line bg-surface p-2 shadow-soft"
        >
          {group.links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isCurrent(link.href) ? "page" : undefined}
                onClick={() => setOpenGroup(null)}
                className="block rounded-xl px-3 py-2 font-bold transition-colors duration-200 hover:bg-peach hover:text-primary-strong aria-[current=page]:bg-peach aria-[current=page]:text-primary-strong"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </li>
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background/90 backdrop-blur-sm">
      <div className="page-width flex h-[4.5rem] items-center justify-between gap-2 sm:gap-4">
        <Link
          href="/"
          // Can shrink, so on the narrowest phones the name wraps instead of
          // pushing the menu button off the screen
          className="min-w-0 transition-opacity duration-200 hover:opacity-80"
          onClick={() => setMenuOpen(false)}
        >
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center xl:gap-1">
            {mainNav.map((item) =>
              isNavGroup(item) ? groupMenu(item) : mainLink(item),
            )}
          </ul>
        </nav>

        <div className="flex items-center sm:gap-1">
          <Link
            href={proLink.href}
            aria-current={isCurrent(proLink.href) ? "page" : undefined}
            // A button of its own, so the paid plan stands apart from reading
            className="mr-1 hidden h-10 items-center rounded-full border-2 border-primary-strong px-4 font-extrabold whitespace-nowrap text-primary-strong transition-colors duration-200 hover:bg-primary-strong hover:text-on-primary aria-[current=page]:bg-primary-strong aria-[current=page]:text-on-primary lg:flex"
          >
            {proLink.label}
          </Link>
          <Link
            href="/search"
            title="Search"
            aria-current={isCurrent("/search") ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
            className={iconButton}
          >
            <span className="sr-only">Search</span>
            <svg
              viewBox="0 0 24 24"
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M16.5 16.5L21 21" />
            </svg>
          </Link>
          <BagButton
            className={iconButton}
            current={isCurrent("/shop/bag")}
            onClick={() => setMenuOpen(false)}
          />
          {showAdminLink && me?.isAdmin && (
            <Link
              href={adminLink.href}
              aria-current={isCurrent(adminLink.href) ? "page" : undefined}
              // A labelled button, since an icon alone was easy to misread
              className="mx-1 hidden h-9 items-center rounded-full border-2 border-primary-strong px-3 text-sm font-extrabold text-primary-strong transition-colors duration-200 hover:bg-primary-strong hover:text-on-primary aria-[current=page]:bg-primary-strong aria-[current=page]:text-on-primary xl:flex"
            >
              {adminLink.label}
            </Link>
          )}
          <Link
            href="/account"
            title="Account"
            aria-current={
              isCurrent("/account") || isCurrent("/login") ? "page" : undefined
            }
            onClick={() => setMenuOpen(false)}
            className={iconButton}
          >
            <span className="sr-only">
              {me?.signedIn ? "Your account" : "Account"}
            </span>
            {me === null ? (
              // Still asking who's signed in: a soft placeholder, so the
              // photo doesn't replace a person icon a moment later
              <span
                className="size-8 animate-pulse rounded-full bg-peach"
                aria-hidden="true"
              />
            ) : me.signedIn && (me.avatarUrl || me.name) ? (
              <Avatar
                src={me.avatarUrl ?? null}
                name={me.name ?? ""}
                size={32}
              />
            ) : (
              <svg
                viewBox="0 0 24 24"
                className="size-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
              </svg>
            )}
          </Link>
          <button
            ref={menuButton}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className={`${iconButton} cursor-pointer lg:hidden`}
          >
            <span className="sr-only">{menuOpen ? "Close" : "Open"} menu</span>
            <svg
              viewBox="0 0 24 24"
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <nav
        id="mobile-menu"
        aria-label="Main"
        hidden={!menuOpen}
        className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-line lg:hidden"
      >
        <ul className="page-width flex flex-col gap-1 py-3">
          {mainNav.map((item, index) => {
            if (isNavGroup(item)) {
              return (
                <li key={item.id}>
                  <p className="px-4 pt-3 pb-1 text-sm font-extrabold tracking-wide text-muted uppercase">
                    {item.label}
                  </p>
                  <ul className="flex flex-col gap-1">
                    {item.links.map(mobileLink)}
                  </ul>
                </li>
              );
            }
            // A line after a group, so the links below don't read as part of it
            const previous = mainNav[index - 1];
            return previous && isNavGroup(previous) ? (
              <Fragment key={item.href}>
                <li
                  aria-hidden="true"
                  className="mx-4 my-2 border-t border-line"
                />
                {mobileLink(item)}
              </Fragment>
            ) : (
              mobileLink(item)
            );
          })}
          <li aria-hidden="true" className="mx-4 my-2 border-t border-line" />
          {mobileLink(proLink)}
          {mobileLink(aboutLink)}
          {showAdminLink && me?.isAdmin && mobileLink(adminLink)}
          <li className="flex items-center justify-between rounded-2xl px-4 py-1">
            <span className="text-lg font-bold">Theme</span>
            <ThemeToggle />
          </li>
        </ul>
      </nav>
    </header>
  );
}
