import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { products as fallbackProducts } from "../data/product";

const StoreContext = createContext();

const API_URL = "https://6b0baa354c1437f1e5144458.mockapi.io/api/v1/products";
const CART_STORAGE_KEY = "rk_cart_v1";

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // GET: Ambil seluruh produk dari MockAPI
  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }
      const data = await response.json();
      setProducts(
        Array.isArray(data) && data.length > 0 ? data : fallbackProducts,
      );
    } catch (err) {
      console.error("Gagal mengambil data dari MockAPI:", err);
      setError(err.message || "Gagal memuat data produk dari server.");
      // Fallback ke data lokal agar aplikasi tetap berjalan saat offline
      setProducts(fallbackProducts);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // POST: Tambah produk baru ke MockAPI
  const addProduct = async (newProduct) => {
    const formattedProduct = {
      ...newProduct,
      price: Number(newProduct.price) || 0,
      sold: Number(newProduct.sold) || 0,
      image: Array.isArray(newProduct.image)
        ? newProduct.image
        : newProduct.image
          ? [newProduct.image]
          : [],
    };

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formattedProduct),
      });
      if (!response.ok) throw new Error("Gagal menambahkan produk ke API");
      const created = await response.json();
      setProducts((prev) => [created, ...prev]);
    } catch (err) {
      console.error("Error POST product:", err);
      setProducts((prev) => [
        { ...formattedProduct, id: String(Date.now()) },
        ...prev,
      ]);
    }
  };

  const updateProduct = async (updatedProduct) => {
    const formattedProduct = {
      ...updatedProduct,
      price: Number(updatedProduct.price) || 0,
      image: Array.isArray(updatedProduct.image)
        ? updatedProduct.image
        : updatedProduct.image
          ? [updatedProduct.image]
          : [],
    };

    try {
      const response = await fetch(`${API_URL}/${updatedProduct.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formattedProduct),
      });
      if (!response.ok) throw new Error("Gagal memperbarui produk di API");
      const saved = await response.json();

      setProducts((prev) =>
        prev.map((item) =>
          String(item.id) === String(saved.id) ? saved : item,
        ),
      );
      setCart((prev) =>
        prev.map((item) =>
          String(item.id) === String(saved.id)
            ? { ...item, ...saved, qty: item.qty }
            : item,
        ),
      );
    } catch (err) {
      console.error("Error PUT product:", err);
      setProducts((prev) =>
        prev.map((item) =>
          String(item.id) === String(formattedProduct.id)
            ? formattedProduct
            : item,
        ),
      );
    }
  };

  // DELETE: Hapus produk dari MockAPI
  const deleteProduct = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Gagal menghapus produk dari API");

      setProducts((prev) =>
        prev.filter((item) => String(item.id) !== String(id)),
      );
      setCart((prev) => prev.filter((item) => String(item.id) !== String(id)));
    } catch (err) {
      console.error("Error DELETE product:", err);
      setProducts((prev) =>
        prev.filter((item) => String(item.id) !== String(id)),
      );
      setCart((prev) => prev.filter((item) => String(item.id) !== String(id)));
    }
  };

  const resetProducts = () => {
    fetchProducts();
  };

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  const [isCartOpen, setIsCartOpen] = useState(false);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find(
        (item) => String(item.id) === String(product.id),
      );
      if (existing) {
        return prev.map((item) =>
          String(item.id) === String(product.id)
            ? { ...item, qty: item.qty + 1 }
            : item,
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          String(item.id) === String(id)
            ? { ...item, qty: item.qty + delta }
            : item,
        )
        .filter((item) => item.qty > 0),
    );
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => String(item.id) !== String(id)));
  };

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  useEffect(() => {
    if (totalItems > 0) {
      document.title = `RumahKeyboard (${totalItems} product)`;
    } else {
      document.title = "RumahKeyboard";
    }
  }, [totalItems]);

  return (
    <StoreContext.Provider
      value={{
        products,
        isLoading,
        error,
        fetchProducts,
        resetProducts,
        addProduct,
        updateProduct,
        deleteProduct,
        cart,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQty,
        removeFromCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
