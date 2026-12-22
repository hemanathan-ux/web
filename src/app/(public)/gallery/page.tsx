import { GalleryGrid } from "@/components/public/gallery-grid";
import { GALLERY, GALLERY_CATEGORIES } from "@/lib/site-data";

export const metadata = { title: "Gallery" };

export default function GalleryPage() {
  return (
    <>
      <section className="bg-surface border-b border-border">
        <div className="container-page py-10 lg:py-14">
          <p className="text-[14px] font-semibold text-primary mb-2">Our Space</p>
          <h1 className="font-headline text-on-background mb-3">Gallery</h1>
          <p className="text-[17px] text-muted max-w-[720px] leading-[1.8]">
            A look at our campus, therapy rooms, pharmacy, and women’s section. Photos shown are clinic/design reference images.
          </p>
        </div>
      </section>
      <section className="section-pad">
        <div className="container-page">
          <GalleryGrid images={GALLERY} categories={GALLERY_CATEGORIES} />
          <p className="text-[13px] text-muted mt-6">Note: Replace with confirmed real clinic photos before public launch.</p>
        </div>
      </section>
    </>
  );
}
