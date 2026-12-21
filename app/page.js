
import Link from "next/link";

const benefits = [
  {
    number: "01",
    title: "Premium Quality",
    description: "Carefully selected products",
  },
  {
    number: "02",
    title: "Secure Payment",
    description: "Safe and protected checkout",
  },
  {
    number: "03",
    title: "Fast Delivery",
    description: "Delivered with care",
  },
  {
    number: "04",
    title: "Easy Returns",
    description: "Simple and transparent",
  },
];

const categories = [
  {
    number: "01",
    name: "Electronics",
    description: "Modern technology",
    detail: "Designed for everyday life",
    bg: "from-[#DED1BE] to-[#C5AE94]",
    accent: "bg-[#8B6E53]",
  },
  {
    number: "02",
    name: "Lifestyle",
    description: "Everyday essentials",
    detail: "Thoughtful living, made simple",
    bg: "from-[#E8DCCB] to-[#D5C2AA]",
    accent: "bg-[#A58A6F]",
  },
  {
    number: "03",
    name: "Essentials",
    description: "Curated selection",
    detail: "Less, but better",
    bg: "from-[#D4C1AA] to-[#B69B7D]",
    accent: "bg-[#6D5140]",
  },
];

export default function Home() {
  return (
    <main className="overflow-hidden bg-[#F7F4EE] text-[#3E3027]">

      {/* HERO */}

      <section className="mx-auto max-w-[1440px] px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-20 lg:px-16 lg:pb-28">

        <div className="grid items-center gap-14 lg:grid-cols-[1fr_0.95fr] lg:gap-16">

          {/* Content */}

          <div className="order-2 lg:order-1">

            <div className="mb-8 flex items-center gap-3">
              <span className="h-px w-10 bg-[#92745B]" />
              <span className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#92745B]">
                The Art of Simple Living
              </span>
            </div>

            <h1 className="max-w-2xl text-[42px] font-medium leading-[1.13] tracking-[-0.045em] sm:text-6xl lg:text-[76px]">
              Designed for
              <span className="mt-1 block font-normal italic text-[#A48669]">
                a better
              </span>
              everyday.
            </h1>

            <p className="mt-8 max-w-md text-sm leading-8 text-[#887969] sm:text-base">
              Discover a thoughtful collection of products where
              timeless design meets everyday functionality.
              Less clutter, more quality, and a better way to live.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-6">

              <Link
                href="/product"
                className="group inline-flex items-center gap-8 rounded-full bg-[#70543F] px-7 py-4 text-sm font-medium text-[#F8F4ED] transition duration-300 hover:bg-[#513B2D]"
              >
                Explore Collection

                <span className="text-lg transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Link>

              <Link
                href="/about"
                className="border-b border-[#C7B5A1] pb-1 text-sm font-medium text-[#70543F] transition hover:border-[#70543F]"
              >
                Our Story
              </Link>

            </div>

            {/* Statistics */}

            <div className="mt-16 grid max-w-lg grid-cols-3 border-t border-[#E5DDD2] pt-8">

              <div>
                <p className="text-2xl font-medium tracking-tight sm:text-3xl">
                  500+
                </p>
                <p className="mt-2 text-[10px] uppercase tracking-[0.13em] text-[#A08F7D] sm:text-xs">
                  Products
                </p>
              </div>

              <div className="border-l border-[#E5DDD2] pl-5 sm:pl-8">
                <p className="text-2xl font-medium tracking-tight sm:text-3xl">
                  4.9/5
                </p>
                <p className="mt-2 text-[10px] uppercase tracking-[0.13em] text-[#A08F7D] sm:text-xs">
                  Rating
                </p>
              </div>

              <div className="border-l border-[#E5DDD2] pl-5 sm:pl-8">
                <p className="text-2xl font-medium tracking-tight sm:text-3xl">
                  24/7
                </p>
                <p className="mt-2 text-[10px] uppercase tracking-[0.13em] text-[#A08F7D] sm:text-xs">
                  Support
                </p>
              </div>

            </div>

          </div>

          {/* Visual */}

          <div className="order-1 lg:order-2">

            <div className="relative mx-auto aspect-[4/4.5] max-w-[560px] overflow-hidden rounded-[220px_220px_24px_24px] bg-[#E8DED0]">

              <div className="absolute inset-0 bg-gradient-to-br from-[#EEE5D9] via-[#DCCAB5] to-[#B69A7D]" />

              <div className="absolute -right-20 top-10 h-72 w-72 rounded-full border border-white/30" />
              <div className="absolute -right-8 top-24 h-52 w-52 rounded-full border border-white/30" />

              {/* Abstract product composition */}

              <div className="absolute inset-0 flex items-center justify-center">

                <div className="relative flex h-[68%] w-[65%] items-center justify-center">

                  <div className="absolute bottom-8 h-12 w-64 rounded-[50%] bg-[#72553F]/20 blur-xl" />

                  <div className="absolute left-[8%] top-[20%] h-[65%] w-[35%] rotate-[-12deg] rounded-2xl bg-gradient-to-br from-[#B39A7D] to-[#80654E] shadow-2xl" />

                  <div className="absolute right-[5%] top-[12%] h-[75%] w-[46%] rotate-[7deg] rounded-xl border border-white/30 bg-gradient-to-br from-[#F8F1E7] via-[#E6D8C6] to-[#C8B49B] shadow-[20px_25px_50px_rgba(70,48,31,0.2)]">

                    <div className="absolute inset-x-0 top-[35%] text-center">
                      <p className="text-[9px] uppercase tracking-[0.4em] text-[#8A725D]">
                        Essential
                      </p>
                      <p className="mt-3 text-xl font-light tracking-widest text-[#6D5140]">
                        FORM
                      </p>
                      <div className="mx-auto mt-4 h-px w-8 bg-[#A58A6F]" />
                    </div>

                  </div>

                </div>

              </div>

              {/* Floating Label */}

              <div className="absolute bottom-7 left-7 rounded-xl border border-white/50 bg-[#F7F3EC]/85 px-5 py-4 shadow-lg backdrop-blur-md">

                <p className="text-[10px] uppercase tracking-[0.2em] text-[#A08B75]">
                  Our Selection
                </p>

                <p className="mt-1 text-sm font-medium text-[#594333]">
                  Quality over quantity.
                </p>

              </div>

              <div className="absolute right-7 top-8 text-right">
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#72553F]">
                  Collection
                </p>
                <p className="mt-1 text-xs text-[#72553F]/70">
                  No. 001
                </p>
              </div>

            </div>

          </div>

        </div>

      </section>


      {/* BENEFITS */}

      <section className="border-y border-[#E8DFD4] bg-[#F0EAE1]">

        <div className="mx-auto grid max-w-[1440px] grid-cols-2 px-5 sm:px-8 lg:grid-cols-4 lg:px-16">

          {benefits.map((item, index) => (
            <div
              key={item.number}
              className={`py-8 sm:py-10 lg:px-7 ${
                index !== 0 ? "lg:border-l lg:border-[#DDD1C3]" : ""
              } ${
                index % 2 !== 0 ? "border-l border-[#DDD1C3] pl-5 sm:pl-8 lg:pl-7" : "pr-4"
              } ${
                index > 1 ? "border-t border-[#DDD1C3] lg:border-t-0" : ""
              }`}
            >

              <p className="text-[10px] tracking-[0.2em] text-[#AD957C]">
                {item.number}
              </p>

              <h3 className="mt-3 text-sm font-medium text-[#554333] sm:text-base">
                {item.title}
              </h3>

              <p className="mt-2 text-xs text-[#9A8978]">
                {item.description}
              </p>

            </div>
          ))}

        </div>

      </section>


      {/* FEATURED CATEGORIES */}

      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-16">

        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">

          <div>

            <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#A48669]">
              Explore the Collection
            </p>

            <h2 className="mt-4 text-3xl font-medium tracking-tight sm:text-5xl">
              Thoughtfully selected.
            </h2>

            <p className="mt-4 max-w-md text-sm leading-7 text-[#948271]">
              Explore our carefully curated categories and
              find the pieces that make everyday living better.
            </p>

          </div>

          <Link
            href="/product"
            className="group inline-flex w-fit items-center gap-3 border-b border-[#C9B6A1] pb-2 text-sm text-[#70543F] transition hover:border-[#70543F]"
          >
            View All Products
            <span className="transition-transform group-hover:translate-x-1">
              →
            </span>
          </Link>

        </div>


        <div className="mt-12 grid gap-5 md:grid-cols-3">

          {categories.map((category) => (
            <Link
              key={category.number}
              href="/product"
              className="group"
            >

              <div
                className={`relative flex aspect-[0.9] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${category.bg}`}
              >

                <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full border border-white/30 transition-transform duration-700 group-hover:scale-125" />

                <div className="absolute -left-16 bottom-[-80px] h-72 w-72 rounded-full border border-white/30" />

                <div className="relative flex h-48 w-40 items-center justify-center transition-transform duration-700 group-hover:-translate-y-3">

                  <div className={`absolute h-36 w-28 rotate-[-12deg] rounded-2xl ${category.accent} opacity-80 shadow-xl`} />

                  <div className="absolute h-40 w-28 rotate-[7deg] rounded-2xl border border-white/50 bg-[#F7F1E8]/80 shadow-xl backdrop-blur-sm">

                    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center">
                      <p className="text-[9px] uppercase tracking-[0.3em] text-[#8B7159]">
                        Collection
                      </p>
                      <p className="mt-2 text-lg font-light tracking-wider text-[#70543F]">
                        {category.number}
                      </p>
                    </div>

                  </div>

                </div>

                <span className="absolute right-6 top-6 text-xs tracking-widest text-[#70543F]/60">
                  {category.number}
                </span>

                <span className="absolute bottom-6 left-6 text-[10px] uppercase tracking-[0.2em] text-[#70543F]/70">
                  Discover More
                </span>

                <span className="absolute bottom-6 right-6 text-xl text-[#70543F] transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>

              </div>

              <div className="mt-6 flex items-start justify-between gap-3">

                <div>
                  <h3 className="text-xl font-medium tracking-tight text-[#49382B]">
                    {category.name}
                  </h3>

                  <p className="mt-2 text-sm text-[#8F7D6C]">
                    {category.description}
                  </p>

                  <p className="mt-1 text-xs text-[#AA9A89]">
                    {category.detail}
                  </p>
                </div>

              </div>

            </Link>
          ))}

        </div>

      </section>


      {/* PHILOSOPHY */}

      <section className="bg-[#EAE1D5]">

        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-2 lg:gap-24 lg:px-16">

          <div>

            <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#9C7D60]">
              Our Philosophy
            </p>

            <h2 className="mt-5 max-w-lg text-4xl font-medium leading-[1.2] tracking-tight text-[#49382B] sm:text-6xl">
              Less noise.
              <span className="mt-2 block font-normal italic text-[#9D8064]">
                More meaning.
              </span>
            </h2>

          </div>

          <div>

            <div className="mb-7 h-px w-14 bg-[#A78A6D]" />

            <p className="max-w-xl text-base leading-8 text-[#786655]">
              We believe great products don't need to be complicated.
              Every choice should have a purpose, every detail should
              matter, and every experience should feel effortless.
            </p>

            <p className="mt-5 max-w-xl text-sm leading-8 text-[#958371]">
              That's why we focus on thoughtful design, reliable quality
              and timeless essentials that bring more value to everyday life.
            </p>

            <Link
              href="/about"
              className="group mt-9 inline-flex items-center gap-4 border-b border-[#BDA58C] pb-2 text-sm font-medium text-[#594333] transition hover:border-[#70543F]"
            >
              Discover Our Story
              <span className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>

          </div>

        </div>

      </section>


      {/* FINAL CTA */}

      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-16">

        <div className="relative overflow-hidden rounded-[28px] bg-[#624936] px-6 py-20 text-center sm:px-12 sm:py-28">

          <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border border-white/10" />

          <div className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full border border-white/10" />

          <div className="pointer-events-none absolute -bottom-48 -left-20 h-96 w-96 rounded-full border border-white/10" />

          <div className="relative mx-auto max-w-2xl">

            <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-[#D8C4AB]">
              A Better Everyday Starts Here
            </p>

            <h2 className="mt-6 text-3xl font-medium leading-tight tracking-tight text-[#F8F3EB] sm:text-5xl">
              Find beauty in the
              <span className="block mt-2 font-normal italic text-[#D9BFA0]">
                everyday essentials.
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-lg text-sm leading-8 text-[#D2C1AF]">
              Discover products chosen with purpose, designed with care,
              and made to be part of your everyday life.
            </p>

            <Link
              href="/product"
              className="group mt-9 inline-flex items-center gap-8 rounded-full bg-[#F7F3EC] px-8 py-4 text-sm font-medium text-[#604633] transition duration-300 hover:bg-[#E5D6C5]"
            >
              Shop Collection

              <span className="text-lg transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>

          </div>

        </div>

      </section>

    </main>
  );
}
