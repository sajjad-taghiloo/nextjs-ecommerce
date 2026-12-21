
import Link from "next/link";
import CartButton from "./CartButton";
import LogoutButton from "./LogoutButton";
import { getCurrentUser } from "@/lib/auth";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/product", label: "Shop" },
  { href: "/about", label: "Our Story" },
  { href: "/contactus", label: "Contact" },
];

export default async function Navbar() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E9E0D5] bg-[#F7F4EE]/95 backdrop-blur-xl">

      <nav className="mx-auto flex h-[82px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-16">

        {/* LOGO */}

        <Link
          href="/"
          className="group flex shrink-0 flex-col"
        >
          <span className="text-[23px] font-semibold tracking-[-0.07em] text-[#49382B] transition-colors group-hover:text-[#94775B]">
            MY STORE<span className="text-[#A48669]">.</span>
          </span>

          <span className="mt-0.5 text-[8px] uppercase tracking-[0.3em] text-[#A08D79]">
            Everyday Essentials
          </span>
        </Link>


        {/* DESKTOP NAVIGATION */}

        <div className="hidden items-center gap-9 lg:flex">

          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative py-2 text-[13px] font-medium tracking-wide text-[#786858] transition-colors duration-300 hover:text-[#49382B]"
            >
              {item.label}

              <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-[#8B6E53] transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}

        </div>


        {/* DESKTOP ACTIONS */}

        <div className="hidden items-center gap-5 lg:flex">

          <CartButton />

          <div className="h-6 w-px bg-[#E3D8CB]" />

          {user ? (

            <div className="flex items-center gap-4">

              <Link
                href="/dashboard"
                className="flex items-center gap-2 text-[13px] font-medium text-[#70543F] transition hover:text-[#A48669]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EAE1D5] text-xs font-semibold text-[#70543F]">
                  {user.name?.charAt(0)?.toUpperCase()}
                </span>

                <span className="max-w-[110px] truncate">
                  {user.name}
                </span>
              </Link>

              <LogoutButton />

            </div>

          ) : (

            <div className="flex items-center gap-4">

              <Link
                href="/login"
                className="text-[13px] font-medium text-[#70543F] transition hover:text-[#A48669]"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-full bg-[#70543F] px-5 py-2.5 text-[12px] font-medium text-[#F8F4ED] transition duration-300 hover:bg-[#513B2D]"
              >
                Get Started
              </Link>

            </div>

          )}

        </div>


        {/* MOBILE ACTIONS */}

        <div className="flex items-center gap-4 lg:hidden">

          <CartButton />

          <details className="group relative">

            <summary
              aria-label="Open navigation menu"
              className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-[#E5DACD] text-[#70543F] transition hover:bg-[#EAE1D5] [&::-webkit-details-marker]:hidden"
            >

              <svg
                className="h-5 w-5 transition-transform duration-300 group-open:rotate-90"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>

            </summary>


            {/* MOBILE MENU */}

            <div className="absolute right-0 top-[54px] z-50 w-[min(88vw,340px)] overflow-hidden rounded-2xl border border-[#E7DDD1] bg-[#F7F4EE] p-5 shadow-[0_20px_60px_rgba(70,48,31,0.12)]">

              <div className="mb-5 border-b border-[#E8DED2] pb-4">

                <p className="text-[10px] uppercase tracking-[0.25em] text-[#A48669]">
                  Navigation
                </p>

                <p className="mt-2 text-lg font-medium text-[#49382B]">
                  Explore our store.
                </p>

              </div>


              <div className="flex flex-col">

                {navigation.map((item, index) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center justify-between border-b border-[#ECE4DA] py-4 text-sm font-medium text-[#70543F] transition hover:pl-2 hover:text-[#A48669]"
                  >

                    {item.label}

                    <span className="text-xs text-[#B39B81]">
                      0{index + 1}
                    </span>

                  </Link>
                ))}

              </div>


              <div className="mt-5 border-t border-[#E8DED2] pt-5">

                {user ? (

                  <div className="flex flex-col gap-4">

                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#A08D79]">
                        Signed in as
                      </p>

                      <p className="mt-1 text-sm font-medium text-[#49382B]">
                        {user.name}
                      </p>
                    </div>

                    <Link
                      href="/dashboard"
                      className="text-sm font-medium text-[#70543F] hover:text-[#A48669]"
                    >
                      My Dashboard →
                    </Link>

                    <LogoutButton />

                  </div>

                ) : (

                  <div className="flex flex-col gap-4">

                    <Link
                      href="/login"
                      className="text-sm font-medium text-[#70543F]"
                    >
                      Login to your account
                    </Link>

                    <Link
                      href="/register"
                      className="rounded-full bg-[#70543F] px-5 py-3 text-center text-sm font-medium text-[#F8F4ED] transition hover:bg-[#513B2D]"
                    >
                      Create Account
                    </Link>

                  </div>

                )}

              </div>

            </div>

          </details>

        </div>

      </nav>

    </header>
  );
}
