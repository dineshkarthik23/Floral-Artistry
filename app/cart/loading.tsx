import { SectionLoader, SkeletonLoader } from "@/components/loading/Loading";

export default function CartLoading() {
  return <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:px-12 lg:py-20"><SkeletonLoader className="h-12 w-64" /><div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]"><SectionLoader className="h-96" /><SectionLoader className="h-64" /></div></main>;
}
