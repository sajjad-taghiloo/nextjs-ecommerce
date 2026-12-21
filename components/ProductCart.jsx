
import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "./AddToCartButton";
import FavoriteButton from "./FavoriteButton";

export default function ProductCard({ product }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[20px] border border-[#EAE2D8] bg-[#FDFBF7] transition-all duration-500 hover:-translate-y-1 hover:border-[#D8C6B2] hover:shadow-[0_16px_40px_rgba(74,54,38,0.09)]">

      {/* Product Image */}

      <div className="relative m-2.5 overflow-hidden rounded-[14px] bg-[#F1EBE2]">

        <Link
          href={`/product/${product.id}`}
          className="relative block aspect-[4/4.2] w-full"
          aria-label={`View ${product.title}`}
        >

          <Image
            src={product.image}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-contain p-8 transition-transform duration-700 ease-out group-hover:scale-110"
          />

        </Link>

        {/* Rating */}

        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/70 bg-[#FDFBF7]/90 px-3 py-1.5 shadow-sm backdrop-blur-md">

          <span className="text-[11px] text-[#A48669]">
            ★
          </span>

          <span className="text-[11px] font-semibold tabular-nums text-[#594333]">
            {product.rating.rate}
          </span>

        </div>

        {/* Favorite */}

        <div className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/70 bg-[#FDFBF7]/90 shadow-sm backdrop-blur-md transition-colors hover:bg-white">

          <FavoriteButton productId={product.id} />

        </div>

        {/* Image Bottom Label */}

        <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-[#70543F]/90 px-3 py-1.5 text-[9px] font-medium uppercase tracking-[0.15em] text-[#F8F3EB] opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
          Explore Product
        </div>

      </div>


      {/* Product Content */}

      <div className="flex flex-1 flex-col px-4 pb-4 pt-2 sm:px-5 sm:pb-5">

        {/* Category */}

        <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.17em] text-[#A48669]">
          {product.category}
        </p>

        {/* Title */}

        <Link href={`/product/${product.id}`}>

          <h2 className="line-clamp-2 min-h-[3.5rem] text-[14px] font-semibold leading-7 text-[#49382B] transition-colors duration-300 group-hover:text-[#96785B]">
            {product.title}
          </h2>

        </Link>


        {/* Rating Count */}

        <p className="mt-1 text-[11px] text-[#A39483]">
          {product.rating.count} customer reviews
        </p>


        {/* Price */}

        <div className="mt-5 flex items-end justify-between border-t border-[#EEE6DC] pt-4">

          <div>

            <p className="text-[10px] uppercase tracking-[0.15em] text-[#A39483]">
              Price
            </p>

            <p className="mt-1 text-xl font-semibold tracking-tight text-[#49382B]">
              ${product.price}
            </p>

          </div>

          <Link
            href={`/product/${product.id}`}
            aria-label={`View details of ${product.title}`}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4D8CA] text-[#70543F] transition-all duration-300 hover:border-[#70543F] hover:bg-[#70543F] hover:text-white"
          >
            <span className="text-lg">↗</span>
          </Link>

        </div>


        {/* Add To Cart */}

        <div className="mt-4">
          <AddToCartButton product={product} />
        </div>

      </div>

    </article>
  );
}
