
"use client";

import { useState } from "react";

export default function ProductSearch({ onSearch }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    onSearch({
      search,
      category,
      minPrice,
      maxPrice
    });
  }

  function handleClear() {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");

    onSearch({
      search: "",
      category: "",
      minPrice: "",
      maxPrice: ""
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-4 rounded-xl shadow-md mb-8"
    >
      <h2 className="text-xl font-bold mb-4">
        Find Your Products
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        <input
          type="search"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-3 rounded-lg w-full"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border p-3 rounded-lg w-full"
        >
          <option value="">All Categories</option>
          <option value="Bitter Kola">Bitter Kola</option>
          <option value="Sesame Seeds">Sesame Seeds</option>
          <option value="Cashew Nuts">Cashew Nuts</option>
          <option value="Ginger">Ginger</option>
          <option value="Hibiscus Flower">Hibiscus Flower</option>
          <option value="Palm Oil">Palm Oil</option>
          <option value="Cassava Flakes">Cassava Flakes</option>
        </select>

        <input
          type="number"
          min="0"
          placeholder="Minimum price (₦)"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          className="border p-3 rounded-lg w-full"
        />

        <input
          type="number"
          min="0"
          placeholder="Maximum price (₦)"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="border p-3 rounded-lg w-full"
        />
      </div>

      <div className="flex gap-3 mt-4">
        <button
          type="submit"
          className="bg-green-700 text-white px-6 py-3 rounded-lg hover:bg-green-800"
        >
          Search
        </button>

        <button
          type="button"
          onClick={handleClear}
          className="bg-gray-200 px-6 py-3 rounded-lg hover:bg-gray-300"
        >
          Clear Filters
        </button>
      </div>
    </form>
  );
}
