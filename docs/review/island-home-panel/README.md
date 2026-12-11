# Interactive Home portfolio panel

Home opens a dark, scrollable panel using the same content and components as the Classic homepage. The overview accent is `#ffa013`. The overview text clears during the camera move. Desktop uses the left 48% for HQ and the fountain. Narrow or short windows show the scene above the panel. Back to island or Escape restores the overview.

[Desktop arrival](interactive-world-home-panel-desktop.webp) · [Phone arrival](interactive-world-home-panel-mobile.webp) · [Overview render measurements](interactive-world-metrics.json)

The Home banner reuses the Classic graphite portrait with a transparent surround. Section spacing and card columns respond to the panel width. The desktop and phone arrival captures show the updated layout.

Headless Edge covered eight overview sizes and verified all Home sections and FAQ interaction. Additional Home checks at 320 × 568, 667 × 375, 1024 × 768 and 1440 × 900 confirmed the expected card columns, clear Services scroll target, and no horizontal overflow. TypeScript, the static export and 22 targeted tests passed.

Overview samples ranged from 434 to 566 draw calls and 624,647 to 853,773 triangles. The regenerated desktop and phone posters total 349,506 bytes. The eight existing GLB files total 1,181,952 bytes. The shared transparent AVIFs are 19,044 and 48,873 bytes.
