import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";

import { ArrowUpRightIcon, InstagramIcon, MailIcon, PhoneIcon } from "@/components/Icons";
import { Button } from "@/components/Button";
import { ProductCard } from "@/components/ProductCard";
import { SectionHeading } from "@/components/SectionHeading";
import { CloudinaryImage } from "@/components/CloudinaryImage";
import { getAllCategories } from "@/backend/services/category.service";
import { getAllProducts, getFeaturedProducts } from "@/backend/services/product.service";

export const instant = false;

type HomepageCategory = { id: string; name: string; slug: string; description?: string; image?: string };
type HomepageProduct = { id: string; name: string; pricePaise: number; stock: number; imageUrl?: string; categoryName: string };

function serializeCategory(category: { _id: unknown; name: string; slug: string; description?: string; image?: string }): HomepageCategory {
  return { id: String(category._id), name: category.name, slug: category.slug, ...(category.description ? { description: category.description } : {}), ...(category.image ? { image: category.image } : {}) };
}

function serializeProduct(product: unknown): HomepageProduct {
  const record = product as { _id: unknown; name: string; pricePaise: number; stock: number; images?: Array<{ url: string; isPrimary: boolean }>; category?: { name?: string } | null };
  const primaryImage = record.images?.find((image) => image.isPrimary) ?? record.images?.[0];
  return { id: String(record._id), name: record.name, pricePaise: record.pricePaise, stock: record.stock, ...(primaryImage?.url ? { imageUrl: primaryImage.url } : {}), categoryName: record.category?.name ?? "Floral Artistry" };
}

async function getHomepageData() {
  try {
    const [categoryDocuments, featuredDocuments, newestResult] = await Promise.all([
      getAllCategories(),
      getFeaturedProducts(6),
      getAllProducts(1, 6, "", "", false, "newest"),
    ]);
    return { categories: categoryDocuments.map(serializeCategory), bestsellers: featuredDocuments.map(serializeProduct), newArrivals: newestResult.products.map(serializeProduct), error: null };
  } catch (error) {
    console.error("Homepage data error:", error);
    return { categories: [], bestsellers: [], newArrivals: [], error: "We could not load the latest studio pieces right now." };
  }
}

const currencyFormatter = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });

function ProductGrid({ products, emptyMessage }: { products: HomepageProduct[]; emptyMessage: string }) {
  if (products.length === 0) return <div className="mt-10 rounded-3xl border border-dashed border-[var(--line-strong)] px-6 py-14 text-center text-sm text-[var(--muted)]">{emptyMessage}</div>;
  return <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">{products.map((product) => <ProductCard key={product.id} productId={product.id} name={product.name} category={product.categoryName} price={currencyFormatter.format(product.pricePaise / 100)} pricePaise={product.pricePaise} imageUrl={product.imageUrl} href={`/products/${product.id}`} stock={product.stock} outOfStock={product.stock <= 0} />)}</div>;
}

export default async function Home() {
  await connection();
  const { categories, bestsellers, newArrivals, error } = await getHomepageData();
  const heroProduct = bestsellers[0] ?? newArrivals[0];

  return <div className="w-full min-w-0">
    <section className="w-full min-w-0 border-b border-[var(--line)] bg-[var(--ivory)]">
      <div className="mx-auto grid min-h-[650px] max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[0.88fr_1.12fr] lg:gap-20 lg:px-12 lg:py-24">
        <div className="relative z-10 max-w-xl">
          <p className="mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--gold-dark)]"><span className="h-px w-10 bg-[var(--gold)]" /> Handcrafted resin art</p>
          <h1 className="max-w-2xl font-serif text-6xl leading-[0.92] tracking-[-0.065em] text-[var(--ink)] sm:text-7xl lg:text-[6.4rem]">Objects with a little more <em className="text-[var(--brown)]">soul.</em></h1>
          <p className="mt-8 max-w-md text-base leading-7 text-[var(--muted)] sm:text-lg">Thoughtful pieces for considered spaces. Each one is poured, polished and finished by hand in our small studio.</p>
          <div className="mt-10 flex flex-wrap items-center gap-5"><Button href="/products">Shop the collection</Button><Button href="#story" variant="text">Our approach <span className="ml-2">↗</span></Button></div>
          {heroProduct ? <p className="mt-10 text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Featuring · {heroProduct.name}</p> : null}
        </div>
        <div className="relative mx-auto aspect-[0.9] w-full max-w-[560px]">
          <div className="absolute inset-3 rotate-3 rounded-[2.5rem] bg-[var(--sand)] shadow-[0_30px_80px_rgba(102,73,58,0.18)] sm:inset-7" />
          <div className="absolute inset-0 overflow-hidden rounded-[2.5rem] border border-white/50 bg-[var(--blush)] shadow-[0_24px_70px_rgba(60,43,34,0.12)]">
            {heroProduct?.imageUrl ? <CloudinaryImage src={heroProduct.imageUrl} alt={heroProduct.name} sizes="(min-width: 1024px) 50vw, 100vw" priority className="object-cover transition-transform duration-700 hover:scale-105" /> : <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_18%,rgba(255,255,255,0.86),transparent_14%),radial-gradient(circle_at_70%_78%,rgba(255,220,199,0.6),transparent_22%),linear-gradient(135deg,#ddc9be_0%,#a87668_48%,#4f413d_100%)]" />}
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--ink)]/45 via-transparent to-transparent" />
          </div>
          <div className="absolute bottom-5 left-0 rounded-2xl border border-[var(--line)] bg-[var(--paper)]/92 px-5 py-4 shadow-[var(--shadow-soft)] backdrop-blur sm:bottom-12 sm:-left-8"><p className="font-serif text-xl text-[var(--ink)]">Made slowly.</p><p className="mt-1 text-xs tracking-[0.12em] text-[var(--muted)]">KEPT FOREVER</p></div>
        </div>
      </div>
    </section>

    <section id="collections" className="w-full min-w-0 border-b border-[var(--line)] bg-[var(--paper)]">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <SectionHeading eyebrow="Collections" title="Pieces that let the room breathe." description="Explore the collections taking shape in the Floral Artistry studio, each one made with the same care as every individual piece." />
        {error ? <p className="mt-10 rounded-2xl border border-[#c98e83]/40 bg-[#f5e4df] px-5 py-4 text-sm text-[#7d4037]" role="alert">{error}</p> : null}
        {categories.length > 0 ? <div className="mt-14 grid gap-5 md:grid-cols-3">{categories.map((category) => <Link key={category.id} href={`/categories/${category.slug}`} className="group block rounded-[1.75rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)]"><div className="fa-hover-lift relative aspect-[1.08] overflow-hidden rounded-[1.75rem] border border-[var(--line)] bg-[var(--sand)]">{category.image ? <CloudinaryImage src={category.image} alt={category.name} sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" /> : <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.8),transparent_20%),linear-gradient(135deg,#d5c2b5,#8f6f62)]" aria-hidden="true" />}<div className="absolute inset-0 bg-gradient-to-t from-[var(--ink)]/80 via-transparent to-transparent" /><div className="absolute inset-x-6 bottom-6 flex items-end justify-between text-white"><div><p className="text-xs uppercase tracking-[0.18em] text-white/70">Collection</p><h3 className="mt-2 font-serif text-3xl tracking-[-0.04em]">{category.name}</h3></div><ArrowUpRightIcon className="mb-1 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" /></div></div></Link>)}</div> : <div className="mt-14 rounded-3xl border border-dashed border-[var(--line-strong)] px-6 py-12 text-center text-sm text-[var(--muted)]">Our collections are being prepared in the studio. Check back soon.</div>}
      </div>
    </section>

    <section id="bestsellers" className="w-full min-w-0">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"><SectionHeading eyebrow="Bestsellers" title="The pieces customers return to." description="Our featured studio selection, chosen to hold a little more meaning in everyday spaces." /><Button href="/products" variant="text" className="shrink-0">Shop all pieces <span className="ml-2">↗</span></Button></div>
        <ProductGrid products={bestsellers} emptyMessage="Featured pieces will appear here as the collection grows." />
      </div>
    </section>

    <section id="new-arrivals" className="w-full min-w-0 border-y border-[var(--line)] bg-[var(--paper)]">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12 lg:py-28"><SectionHeading eyebrow="New arrivals" title="Fresh from the studio." description="The newest active pieces, poured and polished with the same unhurried care." /><ProductGrid products={newArrivals} emptyMessage="New pieces are on their way from the studio." /></div>
    </section>

    <section id="story" className="w-full min-w-0">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 py-20 sm:px-8 md:grid-cols-[0.8fr_1.2fr] md:items-center lg:px-12 lg:py-32">
        <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-[2rem] bg-[var(--sand)] shadow-[var(--shadow-soft)]"><Image src="/images/work-space.jpg" alt="Floral Artistry workspace" fill sizes="(min-width: 768px) 42vw, 100vw" className="object-cover" /></div>
        <div className="max-w-xl"><SectionHeading eyebrow="The studio" title="A little less perfect. A lot more personal." description="Resin has a way of holding onto a moment: a petal, a ripple, a glint of afternoon light. We make pieces that leave room for those small surprises, so every object feels like it belongs only to you." /><Button href="#about-us" variant="text" className="mt-8">Meet the maker <span className="ml-2">↗</span></Button></div>
      </div>
    </section>

    <section id="about-us" className="w-full min-w-0 border-y border-[var(--line)] bg-[var(--paper)]"><div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 md:grid-cols-[0.9fr_1.1fr] md:items-center lg:gap-20 lg:px-12 lg:py-28"><div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-[2rem] bg-[var(--sand)] shadow-[var(--shadow-soft)]"><Image src="/images/meenakshi-about.png" alt="Meenakshi holding a handmade resin clock" fill sizes="(min-width: 768px) 42vw, 100vw" className="object-cover" /></div><div className="max-w-xl"><SectionHeading eyebrow="About us" title="Made from memories, with heart." /><div className="mt-7 space-y-6 text-base leading-8 text-[var(--muted)] sm:text-lg"><p>Hi, I&apos;m Meenakshi, a self-taught resin artist. What began as a passion during my school days has now blossomed into my little business. I lovingly preserve your precious flowers and transform real blooms into timeless, handcrafted jewellery.</p><p className="font-serif text-2xl italic leading-9 text-[var(--brown)]">“Turning your beautiful memories into everlasting treasures, one bloom at a time.” </p></div></div></div></section>

    <section id="contact-us" className="w-full min-w-0"><div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12 lg:py-28"><div className="mx-auto max-w-2xl text-center"><SectionHeading align="center" eyebrow="Contact us" title="Let’s make something meaningful." description="Have a question about preserving your flowers or finding the right piece? We would love to hear from you." /></div><div className="mt-14 grid gap-4 md:grid-cols-3"><a href="tel:9952737222" className="fa-hover-lift fa-card p-7 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--blush)] text-[var(--brown)]"><PhoneIcon size={22} /></span><h3 className="mt-5 font-serif text-2xl text-[var(--ink)]">Phone</h3><p className="mt-2 text-sm text-[var(--muted)]">9952737222</p></a><a href="mailto:floralartistrybymeenu@gmail.com" className="fa-hover-lift fa-card p-7 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--blush)] text-[var(--brown)]"><MailIcon size={22} /></span><h3 className="mt-5 font-serif text-2xl text-[var(--ink)]">Email</h3><p className="mt-2 break-words text-sm text-[var(--muted)]">floralartistrybymeenu@gmail.com</p></a><a href="https://www.instagram.com/_floralartistry._/" target="_blank" rel="noreferrer" className="fa-hover-lift fa-card p-7 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--blush)] text-[var(--brown)]"><InstagramIcon size={22} /></span><h3 className="mt-5 font-serif text-2xl text-[var(--ink)]">Instagram</h3><p className="mt-2 text-sm text-[var(--muted)]">@_floralartistry._</p></a></div></div></section>
  </div>;
}
