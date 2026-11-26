export default function CustomerFooter() {
  return (
    <footer className="w-full bg-surface-container-low py-space-xl mt-space-xl">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-space-md text-on-surface-variant">
        <div className="flex items-center gap-space-sm">
          <span className="font-title text-title text-primary">
            SHARSHARA.UZ
          </span>
          <span className="text-xs">
            {"Milliy taomlar & tezkor yetkazib berish ekotizimi"}
          </span>
        </div>
        <div className="font-label-sm text-label-sm">
          © 2025 SHARSHARA.UZ. Barcha huquqlar himoyalangan.
        </div>
      </div>
    </footer>
  );
}
