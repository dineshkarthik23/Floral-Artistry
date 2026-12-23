import { ProductGridSkeleton, SkeletonLoader } from "@/components/loading/Loading";

export default function CategoryLoading() {
  return <main className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-24"><SkeletonLoader className="h-12 w-1/2" /><div className="mt-12"><ProductGridSkeleton /></div></main>;
}
