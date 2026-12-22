
import Link from "next/link";
import { getProducts } from "@/lib/api/products";
import ProductCard from "@/components/ProductCart";

const benefits = [
  {
    number: "01",
    title: "Premium Quality",
    description: "Carefully selected products",
    icon: "✧",
  },
  {
    number: "02",
    title: "Secure Payment",
    description: "Safe and protected checkout",
    icon: "◇",
  },
  {
    number: "03",
    title: "Fast Delivery",
    description: "Delivered with care",
    icon: "↗",
  },
  {
    number: "04",
    title: "Easy Returns",
    description: "Simple and transparent",
    icon: "↺",
  },
];

const categories = [
  {
    number: "01",
    name: "Electronics",
    description: "Technology for modern living",
    shape: "electronics",
    background: "bg-[#E5D9CB]",
  },
  {
    number: "02",
    name: "Lifestyle",
    description: "Comfort in every detail",
    shape: "lifestyle",
    background: "bg-[#DED2C3]",
  },
  {
    number: "03",
    name: "Essentials",
    description: "Thoughtful everyday choices",
    shape: "essentials",
    background: "bg-[#E9DFD3]",
  },
];

function CategoryArtwork({ type }) {
  if (type === "electronics") {
    return (
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute right-[-25px] top-[-35px] h-56 w-56 rounded-full border border-[#A48669]/30" />
        <div className="absolute right-[-5px] top-[-15px] h-44 w-44 rounded-full border border-[#A48669]/40" />

        <div className="absolute right-[18%] top-[17%] h-36 w-24 rotate-[-12deg] rounded-[24px] border-[7px] border-[#49382B] bg-gradient-to-br from-[#B9A18A] to-[#70543F] shadow-xl">
          <div className="absolute inset-2 rounded-[15px] border border-white/20 bg-gradient-to-br from-[#D9C8B5] to-[#8A6B50]" />
          <div className="absolute bottom-5 left-1/2 h-1 w-8 -translate-x-1/2 rounded-full bg-[#49382B]/50" />
        </div>

        <div className="absolute bottom-[-35px] right-[12%] h-24 w-48 rounded-t-full border border-[#A48669]/40 bg-[#C6B19A]/70" />

        <div className="absolute bottom-[18%] left-[12%] h-16 w-16 rounded-full bg-[#F7F4EE]/50 blur-xl" />
      </div>
    );
  }

  if (type === "lifestyle") {
    return (
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute right-[12%] top-[10%] h-36 w-36 rounded-full bg-[#F7F4EE]/40 blur-2xl" />

        <div className="absolute bottom-[12%] right-[13%] h-28 w-40 rounded-t-[50px] rounded-b-2xl bg-[#A48669] shadow-lg" />

        <div className="absolute bottom-[33%] right-[18%] h-20 w-28 rounded-t-[35px] bg-[#70543F]" />

        <div className="absolute bottom-[12%] right-[35%] h-20 w-5 rounded-full bg-[#49382B]" />
        <div className="absolute bottom-[12%] right-[17%] h-20 w-5 rounded-full bg-[#49382B]" />

        <div className="absolute bottom-[24%] right-[23%] h-24 w-24 rounded-full border border-[#F7F4EE]/40" />

        <div className="absolute left-[18%] top-[18%] h-24 w-24 rounded-full border border-[#A48669]/40" />
        <div className="absolute left-[24%] top-[25%] h-12 w-12 rounded-full bg-[#F7F4EE]/50" />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute right-[13%] top-[12%] h-36 w-36 rounded-full border border-[#A48669]/40" />

      <div className="absolute right-[20%] top-[20%] h-28 w-24 rounded-t-[40px] rounded-b-[18px] bg-gradient-to-br from-[#C9B49D] to-[#8D7158] shadow-lg">
        <div className="absolute left-1/2 top-[-13px] h-5 w-8 -translate-x-1/2 rounded-t-lg bg-[#70543F]" />
        <div className="absolute inset-3 rounded-t-[30px] border border-white/20" />
      </div>

      <div className="absolute bottom-[12%] right-[12%] h-12 w-40 rounded-t-full bg-[#B59B80]/60" />

      <div className="absolute bottom-[22%] left-[15%] h-20 w-20 rounded-full border border-[#A48669]/50" />
      <div className="absolute bottom-[28%] left-[21%] h-10 w-10 rounded-full bg-[#F7F4EE]/60" />
    </div>
  );
}

export default async function Home() {
  let products = [];

  try {
    const data = await getProducts();
    products = Array.isArray(data) ? data.slice(0, 4) : [];
  } catch (error) {
    console.error("Home products error:", error);
  }

  return (
    <main className="overflow-hidden bg-[#F7F4EE] text-[#49382B]">

      {/* HERO */}
      <section className="mx-auto max-w-[1440px] px-5 pb-8 pt-7 sm:px-8 lg:px-12 lg:pt-10">

        <div className="relative grid min-h-[470px] overflow-hidden rounded-[28px] bg-[#EAE1D5] lg:grid-cols-[1fr_0.95fr]">

          {/* Background decoration */}
          <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full border border-[#A48669]/20" />
          <div className="pointer-events-none absolute -left-12 -top-12 h-48 w-48 rounded-full border border-[#A48669]/20" />

          {/* Text */}
          <div className="relative z-10 flex flex-col justify-center px-7 py-12 sm:px-12 lg:px-16 lg:py-16">

            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-9 bg-[#A48669]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#92745B]">
                The Art of Simple Living
              </span>
            </div>

            <h1 className="max-w-xl text-[46px] font-medium leading-[1.08] tracking-[-0.055em] sm:text-6xl lg:text-[68px]">
              Designed for
              <span className="mt-2 block font-normal italic text-[#A48669]">
                a better everyday.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-sm leading-8 text-[#786655]">
              Discover a thoughtful collection of products where
              timeless design meets everyday functionality.
              Less clutter, more quality, and a better way to live.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">

              <Link
                href="/product"
                className="group inline-flex items-center gap-7 rounded-full bg-[#70543F] px-7 py-4 text-sm font-medium text-white transition duration-300 hover:-translate-y-1 hover:bg-[#49382B]"
              >
                Shop Collection
                <span className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Link>

              <Link
                href="/about"
                className="border-b border-[#B9A38B] pb-1 text-sm font-medium text-[#70543F] transition hover:border-[#49382B]"
              >
                Our Story
              </Link>

            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#D5C6B5] pt-6 text-[10px] font-medium uppercase tracking-[0.13em] text-[#8C7865]">
              <span>Quality First</span>
              <span className="h-1 w-1 rounded-full bg-[#A48669]" />
              <span>Thoughtful Design</span>
              <span className="h-1 w-1 rounded-full bg-[#A48669]" />
              <span>Everyday Living</span>
            </div>

          </div>

          {/* Geometric Artwork */}
          <div className="relative min-h-[330px] overflow-hidden sm:min-h-[400px] lg:min-h-full">

            <div className="absolute inset-0 bg-gradient-to-br from-[#D8C6B2] via-[#E6D9CA] to-[#CBB69F]" />

            <div className="absolute right-[-8%] top-[-15%] h-[430px] w-[430px] rounded-full border border-white/40" />
            <div className="absolute right-[2%] top-[-5%] h-[330px] w-[330px] rounded-full border border-white/40" />
            <div className="absolute right-[12%] top-[7%] h-[230px] w-[230px] rounded-full border border-white/50" />

            {/* Main object */}
            <div className="absolute left-1/2 top-[48%] h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#F7F0E7] via-[#C7B29B] to-[#8D7158] shadow-[20px_30px_60px_rgba(73,56,43,0.2)] sm:h-60 sm:w-60 lg:h-64 lg:w-64">
              <div className="absolute inset-5 rounded-full border border-white/50" />
              <div className="absolute inset-12 rounded-full bg-gradient-to-br from-[#E8D9C7] to-[#B69A7C] shadow-inner" />
              <div className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F7F4EE]/80 shadow-lg" />
            </div>

            {/* Pedestal */}
            <div className="absolute bottom-[13%] left-1/2 h-16 w-[75%] -translate-x-1/2 rounded-t-[45%] border-t border-white/70 bg-gradient-to-b from-[#BDA68D] to-[#92765C] shadow-[0_20px_30px_rgba(73,56,43,0.18)]" />

            {/* Floating shapes */}
            <div className="absolute left-[12%] top-[18%] h-16 w-16 rounded-2xl border border-white/70 bg-white/20 shadow-lg backdrop-blur-sm rotate-12" />

            <div className="absolute right-[12%] top-[22%] h-12 w-12 rounded-full bg-[#F7F4EE]/60 shadow-lg" />

            <div className="absolute bottom-[22%] left-[13%] h-10 w-10 rotate-45 border border-white/70 bg-[#A48669]/30" />

            {/* Floating label */}
            <div className="absolute bottom-7 left-5 rounded-xl border border-white/50 bg-[#F7F4EE]/85 px-5 py-3 shadow-xl backdrop-blur-md sm:bottom-10 sm:left-10">
              <p className="text-[9px] uppercase tracking-[0.2em] text-[#A48669]">
                Our Selection
              </p>
              <p className="mt-1 text-sm font-medium text-[#594333]">
                Quality over quantity.
              </p>
            </div>

            <div className="absolute right-6 top-7 text-[10px] font-medium uppercase tracking-[0.25em] text-[#70543F]/70">
              Collection — 001
            </div>

          </div>

        </div>

      </section>


      {/* BENEFITS */}
      <section className="border-y border-[#E8DFD4] bg-[#F0EAE1]">

        <div className="mx-auto grid max-w-[1440px] grid-cols-2 px-5 sm:px-8 lg:grid-cols-4 lg:px-12">

          {benefits.map((item, index) => (
            <div
              key={item.number}
              className={`flex items-center gap-4 py-6 sm:py-7 lg:px-7 ${
                index !== 0 ? "lg:border-l lg:border-[#DDD1C3]" : ""
              } ${
                index % 2 !== 0
                  ? "border-l border-[#DDD1C3] pl-5 sm:pl-8 lg:pl-7"
                  : "pr-4"
              } ${
                index > 1 ? "border-t border-[#DDD1C3] lg:border-t-0" : ""
              }`}
            >

              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#CDBAA5] text-xl text-[#92745B]">
                {item.icon}
              </span>

              <div>
                <h3 className="text-xs font-semibold text-[#554333] sm:text-sm">
                  {item.title}
                </h3>

                <p className="mt-1 text-[10px] text-[#9A8978] sm:text-xs">
                  {item.description}
                </p>
              </div>

            </div>
          ))}

        </div>

      </section>


      {/* FEATURED PRODUCTS */}
      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">

        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

          <div>
            <div className="mb-3 flex items-center gap-3">
              <span className="h-px w-8 bg-[#A48669]" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#A48669]">
                Curated For You
              </p>
            </div>

            <h2 className="text-3xl font-medium tracking-[-0.04em] text-[#49382B] sm:text-4xl">
              Featured Products
            </h2>

            <p className="mt-3 text-sm text-[#948271]">
              A closer look at our selected collection.
            </p>
          </div>

          <Link
            href="/product"
            className="group inline-flex w-fit items-center gap-3 border-b border-[#C9B6A1] pb-2 text-sm font-medium text-[#70543F] transition hover:border-[#70543F]"
          >
            View All Products
            <span className="transition-transform group-hover:translate-x-1">
              →
            </span>
          </Link>

        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E5DDD2] bg-[#FDFBF7] px-6 py-12 text-center">
            <p className="text-sm text-[#887969]">
              Products are temporarily unavailable.
            </p>

            <Link
              href="/product"
              className="mt-4 inline-block text-sm font-medium text-[#70543F] underline underline-offset-4"
            >
              Browse Products
            </Link>
          </div>
        )}

      </section>


      {/* CATEGORIES */}
      <section className="bg-[#F0EAE1] py-16 sm:py-20">

        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">

          <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

            <div>
              <div className="mb-3 flex items-center gap-3">
                <span className="h-px w-8 bg-[#A48669]" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#A48669]">
                  Explore The Store
                </p>
              </div>

              <h2 className="text-3xl font-medium tracking-[-0.04em] text-[#49382B] sm:text-4xl">
                Shop by Category
              </h2>
            </div>

            <Link
              href="/product"
              className="group inline-flex w-fit items-center gap-3 text-sm font-medium text-[#70543F]"
            >
              Explore All
              <span className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>

          </div>

          <div className="grid gap-5 md:grid-cols-3">

            {categories.map((category) => (
              <Link
                key={category.number}
                href="/product"
                className={`group relative block overflow-hidden rounded-2xl ${category.background}`}
              >

                <div className="relative aspect-[1.25] overflow-hidden">

                  <CategoryArtwork type={category.shape} />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#49382B]/40 via-transparent to-transparent opacity-70 transition duration-500 group-hover:opacity-90" />

                  <span className="absolute left-6 top-6 text-[10px] font-medium tracking-[0.2em] text-[#70543F]">
                    {category.number}
                  </span>

                  <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between p-6">

                    <div>
                      <p className="text-[9px] uppercase tracking-[0.23em] text-white/75">
                        Discover Collection
                      </p>

                      <h3 className="mt-2 text-2xl font-medium text-white sm:text-3xl">
                        {category.name}
                      </h3>

                      <p className="mt-2 text-xs text-white/80">
                        {category.description}
                      </p>
                    </div>

                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/70 text-lg text-white transition-all duration-300 group-hover:bg-white group-hover:text-[#49382B]">
                      →
                    </span>

                  </div>

                </div>

              </Link>
            ))}

          </div>

        </div>

      </section>


      {/* PHILOSOPHY */}
      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">

        <div className="grid items-center gap-10 overflow-hidden rounded-[24px] bg-[#EAE1D5] lg:grid-cols-2 lg:gap-14">

          {/* Abstract artwork */}
          <div className="relative min-h-[300px] overflow-hidden sm:min-h-[390px]">

            <div className="absolute inset-0 bg-gradient-to-br from-[#D7C5B0] to-[#B69A7D]" />

            <div className="absolute left-[15%] top-[10%] h-64 w-64 rounded-full border border-white/40" />
            <div className="absolute left-[22%] top-[18%] h-48 w-48 rounded-full border border-white/50" />

            <div className="absolute bottom-[-20px] left-[15%] h-48 w-72 rounded-t-[100px] bg-gradient-to-br from-[#F2E8DC] to-[#A98E73] shadow-2xl" />

            <div className="absolute bottom-[28%] left-[33%] h-32 w-28 rounded-t-full bg-gradient-to-br from-[#E9DCCB] to-[#9E8164] shadow-xl">
              <div className="absolute left-1/2 top-[-12px] h-5 w-9 -translate-x-1/2 rounded-t-lg bg-[#70543F]" />
              <div className="absolute inset-3 rounded-t-full border border-white/40" />
            </div>

            <div className="absolute bottom-[12%] right-[13%] h-24 w-24 rounded-full border border-white/50" />

            <div className="absolute right-[12%] top-[13%] h-14 w-14 rotate-12 rounded-xl border border-white/60 bg-white/20 backdrop-blur-sm" />

            <div className="absolute bottom-7 left-7 rounded-xl border border-white/40 bg-[#F7F4EE]/80 px-4 py-3 backdrop-blur-md">
              <p className="text-[9px] uppercase tracking-[0.2em] text-[#92745B]">
                Our Philosophy
              </p>
              <p className="mt-1 text-xs font-medium text-[#49382B]">
                Simple. Timeless. Thoughtful.
              </p>
            </div>

          </div>

          {/* Content */}
          <div className="px-7 pb-10 sm:px-12 lg:py-12 lg:pl-0 lg:pr-14">

            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#A48669]">
              A Different Perspective
            </p>

            <h2 className="mt-5 text-4xl font-medium leading-[1.15] tracking-[-0.05em] text-[#49382B] sm:text-6xl">
              Less noise.
              <span className="mt-2 block font-normal italic text-[#9D8064]">
                More meaning.
              </span>
            </h2>

            <div className="my-7 h-px w-12 bg-[#A78A6D]" />

            <p className="max-w-lg text-sm leading-8 text-[#786655]">
              We believe great products don't need to be complicated.
              Every choice should have a purpose, every detail should
              matter, and every experience should feel effortless.
            </p>

            <p className="mt-4 max-w-lg text-sm leading-8 text-[#958371]">
              That's why we focus on thoughtful design, reliable quality
              and timeless essentials that bring more value to everyday life.
            </p>

            <Link
              href="/about"
              className="group mt-8 inline-flex items-center gap-4 border-b border-[#BDA58C] pb-2 text-sm font-medium text-[#594333] transition hover:border-[#70543F]"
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
      <section className="mx-auto max-w-[1440px] px-5 pb-16 sm:px-8 sm:pb-20 lg:px-12">

        <div className="relative overflow-hidden rounded-[24px] bg-[#624936] px-6 py-16 text-center sm:px-12 sm:py-20">

          <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -left-20 -bottom-48 h-96 w-96 rounded-full border border-white/10" />

          <div className="pointer-events-none absolute bottom-0 left-8 text-7xl text-[#D9BFA0]/20">
            ✳
          </div>

          <div className="relative mx-auto max-w-2xl">

            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#D8C4AB]">
              A Better Everyday Starts Here
            </p>

            <h2 className="mt-5 text-3xl font-medium leading-tight tracking-[-0.04em] text-[#F8F3EB] sm:text-5xl">
              Find beauty in the
              <span className="mt-2 block font-normal italic text-[#D9BFA0]">
                everyday essentials.
              </span>
            </h2>

            <p className="mx-auto mt-5 max-w-lg text-sm leading-8 text-[#D2C1AF]">
              Discover products chosen with purpose, designed with care,
              and made to be part of your everyday life.
            </p>

            <Link
              href="/product"
              className="group mt-8 inline-flex items-center gap-8 rounded-full bg-[#F7F3EC] px-8 py-4 text-sm font-medium text-[#604633] transition duration-300 hover:-translate-y-1 hover:bg-[#E5D6C5]"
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
