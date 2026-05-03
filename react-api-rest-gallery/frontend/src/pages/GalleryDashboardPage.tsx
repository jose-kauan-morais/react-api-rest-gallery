import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { GalleryImage, PaginatedResponse } from "../lib/types/types";
import api from "../services/api";

function GalleryDashboardPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const { data, isLoading, error } = useQuery<PaginatedResponse<GalleryImage>>({
    queryKey: ["gallery", page, search],
    queryFn: () =>
      api
        .get(`/api/v1/gallery/?page=${page}${search ? `&search=${search}` : ""}`)
        .then((res) => res.data),
  });

  const favoriteMutation = useMutation({
    mutationFn: (id: number) =>
      api.post(`/api/v1/gallery/${id}/toggle_favorite/`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gallery"] });
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  if (isLoading)
    return <p className="text-center mt-10">Carregando galeria...</p>;
  if (error)
    return (
      <p className="text-center mt-10 text-red-500">
        Erro ao carregar a galeria.
      </p>
    );

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <h1 className="text-3xl font-bold text-gray-800">🖼️ Galeria de Imagens</h1>
        <button
          onClick={() => navigate("/gallery/new")}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg font-medium transition"
        >
          + Nova Imagem
        </button>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-8">
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Buscar por título..."
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <button
          type="submit"
          className="bg-gray-700 hover:bg-gray-800 text-white px-4 py-2 rounded-lg transition"
        >
          Buscar
        </button>
        {search && (
          <button
            type="button"
            onClick={() => { setSearch(""); setSearchInput(""); setPage(1); }}
            className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg transition"
          >
            Limpar
          </button>
        )}
      </form>

      {/* Grid */}
      {data?.results.length === 0 ? (
        <p className="text-center text-gray-500 mt-16 text-lg">
          Nenhuma imagem encontrada.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {data?.results.map((img) => (
            <div
              key={img.id}
              className="bg-white border border-gray-200 rounded-xl shadow hover:shadow-lg transition overflow-hidden flex flex-col"
            >
              <div
                className="relative cursor-pointer"
                onClick={() => navigate(`/gallery/${img.id}`)}
              >
                <img
                  src={img.image_url}
                  alt={img.title}
                  className="w-full h-48 object-cover"
                />
                {img.is_favorite && (
                  <span className="absolute top-2 right-2 bg-yellow-400 text-white text-xs px-2 py-0.5 rounded-full font-semibold">
                    ⭐ Favorito
                  </span>
                )}
              </div>
              <div className="p-4 flex flex-col flex-1">
                <h3
                  className="text-lg font-semibold text-gray-800 mb-1 cursor-pointer hover:text-indigo-600"
                  onClick={() => navigate(`/gallery/${img.id}`)}
                >
                  {img.title}
                </h3>
                <p className="text-gray-500 text-sm flex-1 line-clamp-2">
                  {img.description || "Sem descrição"}
                </p>
                <button
                  onClick={() => favoriteMutation.mutate(img.id)}
                  className={`mt-4 text-sm font-medium py-1 px-3 rounded-lg transition ${
                    img.is_favorite
                      ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {img.is_favorite ? "★ Desfavoritar" : "☆ Favoritar"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="flex justify-center items-center mt-10 gap-4">
        <button
          onClick={() => setPage((p) => p - 1)}
          disabled={page === 1}
          className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-5 py-2 rounded-lg disabled:opacity-40 transition"
        >
          ← Anterior
        </button>
        <span className="text-gray-600 font-medium">Página {page}</span>
        <button
          onClick={() => setPage((p) => p + 1)}
          disabled={!data?.next}
          className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-5 py-2 rounded-lg disabled:opacity-40 transition"
        >
          Próximo →
        </button>
      </div>
    </div>
  );
}

export default GalleryDashboardPage;
