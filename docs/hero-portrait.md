# Homepage portrait

## Responsive image

The homepage displays the complete graphite portrait immediately. The browser preloads a responsive 400px or 640px AVIF and can fall back to the original transparent WebP. Update both AVIF sizes when replacing the source artwork.

## Site-wide cursor

The root layout, shared by the main portfolio, venture pages, tools and dashboard, provides a black dot and trailing ring for desktop mouse input. The ring expands over links. The dot and ring stay visible over the portrait while hovering. Form fields, touch, forced colours and reduced motion retain native pointer behaviour.
## Fixed Home preview

On `feature/ios-homepage`, phase 3A uses the existing artwork within a bounded viewport frame. Its CSS Module caps portrait size against the hero's available height and omits optional portrait detail on very short screens. The header avatar keeps a light paper background in both themes so the transparent graphite highlights remain readable. Source variants and preload behavior are unchanged. Classic production retains its original composition until release. See [the fixed-screen notes](ios-home-screen.md).
