import { SectionLoader, SkeletonLoader } from "@/components/loading/Loading";

export default function ProductDetailLoading() {
  return <main className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-2 lg:px-12 lg:py-20"><SectionLoader className="aspect-square" /><div className="space-y-5"><SkeletonLoader className="h-4 w-1/3" /><SkeletonLoader className="h-14 w-4/5" /><SkeletonLoader className="h-24" /><SkeletonLoader className="h-14 w-40" /></div></main>;
}
