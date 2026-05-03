import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { PaginatedResponse } from "../lib/types/types";
import api from "../services/api";

type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
};

function DashboardPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery<PaginatedResponse<Product>>({
    queryKey: ["products", page],
    queryFn: () => api.get(`/api/v1/products/?page=${page}`).then(res => res.data),
  });

  if (isLoading) return <p className="text-center mt-10">Carregando produtos...</p>;
  if (error) return <p className="text-center mt-10 text-red-500">Erro ao carregar os produtos.</p>;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <h1 className="text-3xl font-bold">Produtos</h1>
        <div className="flex gap-3">
          <button
            onClick={() => navigate("/gallery")}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition"
          >
            🖼️ Galeria
          </button>
          <button
            onClick={() => navigate("/products/new")}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition"
          >
            + Novo Produto
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {data?.results.map((product) => (
          <div
            key={product.id}
            className="border p-4 rounded-xl shadow hover:shadow-lg transition cursor-pointer flex flex-col h-full bg-white"
            onClick={() => navigate(`/products/${product.id}`)}
          >
            <img src={product.image_url} alt={product.name} className="w-full h-40 object-cover rounded mb-4" />
            <h3 className="text-xl font-semibold mb-2">{product.name}</h3>
            <p className="text-gray-600 flex-grow overflow-hidden text-ellipsis line-clamp-3">
              {product.description}
            </p>
            <p className="font-bold mt-4">R$ {Number(product.price).toFixed(2)}</p>
          </div>
        ))}
      </div>

      <div className="flex justify-center mt-8 space-x-4">
        <button
          onClick={() => setPage(page - 1)}
          disabled={page === 1}
          className="bg-gray-300 px-4 py-2 rounded disabled:opacity-50"
        >
          Anterior
        </button>
        <button
          onClick={() => setPage(page + 1)}
          disabled={!data?.next}
          className="bg-gray-300 px-4 py-2 rounded disabled:opacity-50"
        >
          Próximo
        </button>
      </div>
    </div>
  );
}

export default DashboardPage;
