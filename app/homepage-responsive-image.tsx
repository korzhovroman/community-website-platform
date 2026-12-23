/* eslint-disable @next/next/no-img-element -- protected variants recheck publication before serving cached bytes */
import { bundledImage, isSiteImage, siteImageSrcSet, variantUrl } from "./site-image-render";
import { homepageImageMaxWidth, homepageImageWidths } from "./homepage-image-sizes";

type Props = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  sizes: string;
  priority?: boolean;
  className?: string;
};

export function HomepageResponsiveImage({ src, alt, width, height, fill = false, sizes, priority = false, className }: Props) {
  const protectedImage = isSiteImage(src);
  const responsive = protectedImage || bundledImage(src);
  const requestedWidth = width ?? (fill ? 1280 : 960);
  const fallbackWidth = homepageImageWidths.find(value => value >= requestedWidth) ?? homepageImageMaxWidth;
  return <img
    src={responsive ? variantUrl(src, fallbackWidth) : src}
    srcSet={responsive ? siteImageSrcSet(src) : undefined}
    sizes={responsive ? sizes : undefined}
    alt={alt}
    width={width ?? (fill || protectedImage ? 1920 : 960)}
    height={height ?? (fill || protectedImage ? 1280 : 640)}
    loading={priority ? "eager" : "lazy"}
    fetchPriority={priority ? "high" : "auto"}
    decoding="async"
    className={className}
    style={fill ? { position: "absolute", inset: 0, width: "100%", height: "100%" } : undefined}
  />;
}
