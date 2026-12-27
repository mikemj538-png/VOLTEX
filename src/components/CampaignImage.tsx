"use client";

import Image from "next/image";
import { useState } from "react";

interface CampaignImageProps {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  fallbackClassName?: string;
}

export function CampaignImage({ src, alt, sizes, priority = false, className = "object-cover", fallbackClassName = "object-contain p-16 opacity-35" }: CampaignImageProps) {
  const [source, setSource] = useState(src);
  const [failed, setFailed] = useState(false);
  return (
    <Image
      src={source}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      onError={() => {
        if (!failed) {
          setFailed(true);
          setSource("/voltex-logo.webp");
        }
      }}
      className={failed ? fallbackClassName : className}
    />
  );
}
