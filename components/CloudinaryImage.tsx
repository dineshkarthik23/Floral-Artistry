"use client";

import Image from "next/image";

import { cloudinaryImageLoader } from "@/lib/cloudinary-image-loader";

type CloudinaryImageProps = {
  src: string;
  alt: string;
  sizes: string;
  className: string;
  priority?: boolean;
};

export function CloudinaryImage({
  src,
  alt,
  sizes,
  className,
  priority = false,
}: CloudinaryImageProps) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
      loader={cloudinaryImageLoader}
    />
  );
}
