import { SkeletonLoader } from "@/components/loading/Loading";

export default function CategoriesLoading() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
      <SkeletonLoader className="h-12 w-2/3" />
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => <div key={index}><SkeletonLoader className="aspect-[1.1] rounded-[2rem]" /><SkeletonLoader className="mt-4 h-6 w-2/3" /></div>)}
      </div>
    </main>
  );
}
