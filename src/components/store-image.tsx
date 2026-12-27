"use client";

import Image from "next/image";

/**
 * Foto de loja/produto: usa next/image para arquivos locais e <img> puro
 * para uploads da demonstração (data URL salva no localStorage).
 */
export function StoreImage({
  src,
  alt,
  className,
  sizes,
  priority,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (src.startsWith("data:") || src.startsWith("http")) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={className} />;
  }
  return <Image src={src} alt={alt} fill sizes={sizes ?? "100vw"} className={className} priority={priority} />;
}

export function StoreThumb({
  src,
  alt,
  size,
  className,
}: {
  src: string;
  alt: string;
  size: number;
  className?: string;
}) {
  if (src.startsWith("data:") || src.startsWith("http")) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} width={size} height={size} className={className} />;
  }
  return <Image src={src} alt={alt} width={size} height={size} className={className} />;
}
