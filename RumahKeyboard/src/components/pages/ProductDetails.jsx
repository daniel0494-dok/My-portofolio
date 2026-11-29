import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import { amount } from "../../lib/utils";
import Button from "../ui/button";

export default function ProductDetails() {
  const { id } = useParams();
  const { products, addToCart } = useStore();

  const product = products.find((item) => String(item.id) === String(id));

  // Normalisasi image agar aman baik berupa array maupun string tunggal (dari form Admin)
  const images = Array.isArray(product?.image)
    ? product.image
    : product?.image
      ? [product.image]
      : [];

  const [selectedImage, setSelectedImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState("desc"); // "desc" | "specs"

  // Reset thumbnail & jumlah saat berpindah produk
  useEffect(() => {
    setSelectedImage(0);
    setQty(1);
    setActiveTab("desc");
  }, [id]);

  if (!product) {
    return (
      <section className="max-w-7xl mx-auto px-4 py-24 min-h-[70vh] flex flex-col items-center justify-center text-center">
        <p className="font-mono text-xs text-brand-900 uppercase tracking-widest mb-2">
          [ 404 // PRODUCT NOT FOUND ]
        </p>
        <h2 className="text-3xl font-bold mb-6">PRODUK TIDAK DITEMUKAN</h2>
        <Link to="/">
          <Button className="primary">← KEMBALI KE KATALOG</Button>
        </Link>
      </section>
    );
  }

  const specsEntries = product.specs ? Object.entries(product.specs) : [];

  const handleAddToCart = () => {
    for (let i = 0; i < qty; i++) {
      addToCart(product);
    }
    setQty(1);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 py-8 min-h-screen">
      {/* BREADCRUMB NAVIGASI */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-brand-600 text-xs font-mono uppercase">
        <div className="flex items-center gap-2">
          <Link to="/" className="hover:text-brand-900 underline">
            HOME
          </Link>
          <span>/</span>
          <span>{product.category}</span>
          <span>/</span>
          <span className="text-brand-900 font-bold">{product.sku}</span>
        </div>
        <Link to="/" className="hover:text-brand-900">
          ← KEMBALI KE KATALOG
        </Link>
      </div>

      {/* GRID ATAS: GALERI KIRI & INFO PRODUK KANAN */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* KOLOM KIRI (7 KOLOM): GAMBAR UTAMA + THUMBNAILS */}
        <div className="lg:col-span-7">
          {/* FRAME GAMBAR UTAMA */}
          <div className="relative border border-brand-600 bg-brand-400 aspect-[4/3] overflow-hidden flex items-center justify-center">
            {images[selectedImage] && (
              <img
                src={images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            )}

            {/* BADGE TAGS DI POJOK KIRI BAWAH GAMBAR (SESUAI DESAIN) */}
            {Array.isArray(product.tags) && product.tags.length > 0 && (
              <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
                {product.tags.map((tag, idx) => (
                  <span
                    key={`${tag}-${idx}`}
                    className="bg-brand-800 text-brand-400 px-2.5 py-1 text-[11px] font-mono uppercase border border-brand-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* THUMBNAIL GALLERY (MUNCUL JIKA GAMBAR > 1) */}
          {images.length > 1 && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-3">
              {images.map((imgUrl, idx) => {
                const isActive = selectedImage === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`border text-left cursor-pointer transition bg-brand-400 ${
                      isActive
                        ? "border-brand-900 ring-1 ring-brand-900"
                        : "border-brand-600 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <div className="px-2 py-1 border-b border-brand-600 text-[10px] font-mono uppercase truncate">
                      0{idx + 1} // VIEW
                    </div>
                    <div className="aspect-4/3 overflow-hidden">
                      <img
                        src={imgUrl}
                        alt={`${product.name} view ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* KOLOM KANAN (5 KOLOM): DETAIL HARGA & AKSI KERANJANG */}
        <div className="lg:col-span-5 flex flex-col">
          {/* KATEGORI & SKU */}
          <div className="flex items-center justify-between text-xs font-mono uppercase mb-2">
            <span className="border border-brand-600 bg-brand-500 px-2.5 py-0.5">
              {product.category}
            </span>
            <span>SKU: {product.sku}</span>
          </div>

          {/* JUDUL PRODUK */}
          <h1 className="text-3xl md:text-4xl font-bold uppercase tracking-tight mb-4">
            {product.name}
          </h1>

          {/* KOTAK HARGA & TERJUAL */}
          <div className="border border-brand-600 bg-brand-400 p-4 mb-6 flex items-baseline justify-between">
            <span className="text-2xl md:text-3xl font-mono font-bold text-brand-900">
              {amount(product.price)}
            </span>
            {typeof product.sold === "number" && (
              <span className="text-xs font-mono uppercase opacity-80">
                TERJUAL {product.sold} UNIT
              </span>
            )}
          </div>

          {/* RINGKASAN DESKRIPSI SINGKAT */}
          <p className="text-sm leading-relaxed mb-6 pb-6 border-b border-brand-600">
            {product.desc}
          </p>

          {/* KONTROL KUANTITAS & TOMBOL KERANJANG */}
          <div className="flex items-stretch gap-3 mb-6">
            <div className="flex items-center border border-brand-600 bg-brand-400">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-4 py-3 font-mono font-bold hover:bg-brand-500 cursor-pointer"
              >
                -
              </button>
              <span className="px-5 py-3 font-mono text-sm font-bold border-x border-brand-600">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="px-4 py-3 font-mono font-bold hover:bg-brand-500 cursor-pointer"
              >
                +
              </button>
            </div>

            <Button
              type="button"
              onClick={handleAddToCart}
              className="primary flex-1 py-3 font-mono text-sm uppercase tracking-wider"
            >
              + KERANJANG — {amount(product.price * qty)}
            </Button>
          </div>

          {/* RINGKASAN SPECS CEPAT (JIKA ADA) */}
          {specsEntries.length > 0 && (
            <div className="border border-brand-600 bg-brand-400 divide-y divide-brand-600 text-xs font-mono">
              {specsEntries.map(([key, val]) => (
                <div key={key} className="grid grid-cols-3 p-2.5 gap-2">
                  <span className="uppercase opacity-75">{key}</span>
                  <span className="col-span-2 font-bold">{String(val)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* BAGIAN BAWAH: TAB DESKRIPSI & SPESIFIKASI TEKNIS */}
      <div className="mt-12">
        {/* HEADER TAB */}
        <div className="flex border-b border-brand-600 font-mono text-xs uppercase">
          <button
            type="button"
            onClick={() => setActiveTab("desc")}
            className={`px-6 py-3.5 border-t border-x border-brand-600 cursor-pointer transition ${
              activeTab === "desc"
                ? "bg-brand-950 text-brand-800 font-bold"
                : "bg-brand-400 hover:bg-brand-500"
            }`}
          >
            01 // DESKRIPSI PRODUK
          </button>

          {specsEntries.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab("specs")}
              className={`px-6 py-3.5 border-t border-r border-brand-600 cursor-pointer transition ${
                activeTab === "specs"
                  ? "bg-brand-950 text-brand-800 font-bold"
                  : "bg-brand-400 hover:bg-brand-500"
              }`}
            >
              02 // SPESIFIKASI TEKNIS
            </button>
          )}
        </div>

        {/* ISI TAB */}
        <div className="border-x border-b border-brand-600 bg-brand-400 p-6 md:p-8">
          {activeTab === "desc" ? (
            <div className="max-w-3xl">
              <p className="text-xs font-mono text-brand-900 uppercase mb-2">
                OVERVIEW // {product.sku}
              </p>
              <h2 className="text-2xl font-bold uppercase mb-4">
                {product.name}
              </h2>
              <p className="text-sm leading-relaxed whitespace-pre-line">
                {product.desc}
              </p>
            </div>
          ) : (
            <div className="max-w-3xl border border-brand-600 divide-y divide-brand-600 font-mono text-xs">
              {specsEntries.map(([key, val]) => (
                <div
                  key={key}
                  className="grid grid-cols-1 sm:grid-cols-3 p-3.5 gap-2"
                >
                  <span className="uppercase opacity-75">{key}</span>
                  <span className="sm:col-span-2 font-bold">{String(val)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
