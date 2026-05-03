import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import type { GalleryImage } from "../lib/types/types";
import api from "../services/api";

function GalleryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: img, isLoading, error } = useQuery<GalleryImage>({
    queryKey: ["gallery-item", id],
    queryFn: () => api.get(`/api/v1/gallery/${id}/`).then((res) => res.data),
    enabled: !!id,
  });

  const favoriteMutation = useMutation({
    mutationFn: () => api.post(`/api/v1/gallery/${id}/toggle_favorite/`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gallery-item", id] });
      queryClient.invalidateQueries({ queryKey: ["gallery"] });
    },
  });

  const handleDelete = async () => {
    if (confirm("Tem certeza que deseja excluir esta imagem?")) {
      try {
        await api.delete(`/api/v1/gallery/${id}/`);
        navigate("/gallery");
      } catch (error) {
        alert(`Erro ao excluir: ${error}`);
      }
    }
  };

  if (isLoading)
    return <p className="text-center mt-10">Carregando imagem...</p>;
  if (error)
    return <p className="text-center mt-10 text-red-500">Erro ao carregar.</p>;
  if (!img) return null;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-2xl overflow-hidden">
        {/* Image */}
        <div className="relative">
          <img
            src={img.image_url}
            alt={img.title}
            className="w-full h-72 object-cover"
          />
          {img.is_favorite && (
            <span className="absolute top-3 right-3 bg-yellow-400 text-white text-sm px-3 py-1 rounded-full font-semibold shadow">
              ⭐ Favorito
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">{img.title}</h1>
          <p className="text-gray-500 text-sm mb-4">
            Adicionado em {new Date(img.created_at).toLocaleDateString("pt-BR")}
          </p>
          <p className="text-gray-700 leading-relaxed mb-6">
            {img.description || "Sem descrição"}
          </p>

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => favoriteMutation.mutate()}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                img.is_favorite
                  ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {img.is_favorite ? "★ Desfavoritar" : "☆ Favoritar"}
            </button>
            <button
              onClick={() => navigate(`/gallery/${img.id}/edit`)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition"
            >
              ✏️ Editar
            </button>
            <button
              onClick={handleDelete}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition"
            >
              🗑️ Excluir
            </button>
            <button
              onClick={() => navigate("/gallery")}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition"
            >
              ← Voltar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GalleryDetailPage;
