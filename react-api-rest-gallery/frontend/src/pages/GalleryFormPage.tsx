import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import * as yup from "yup";
import type { GalleryFormData } from "../lib/types/types";
import api from "../services/api";

const schema = yup.object().shape({
  title: yup.string().required("Título obrigatório"),
  description: yup.string().default(""),
  image_url: yup.string().url("URL inválida").required("URL da imagem obrigatória"),
});

function GalleryFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<GalleryFormData>({
    resolver: yupResolver(schema),
  });

  const imageUrl = watch("image_url");

  useEffect(() => {
    if (id) {
      api.get(`/api/v1/gallery/${id}/`).then((res) => {
        const img = res.data;
        setValue("title", img.title);
        setValue("description", img.description);
        setValue("image_url", img.image_url);
      });
    }
  }, [id, setValue]);

  const onSubmit = async (data: GalleryFormData) => {
    try {
      if (id) {
        await api.put(`/api/v1/gallery/${id}/`, data);
      } else {
        await api.post("/api/v1/gallery/", data);
      }
      navigate("/gallery");
    } catch (error) {
      alert(`Erro ao salvar imagem: ${error}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-xl p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          {id ? "✏️ Editar Imagem" : "➕ Nova Imagem"}
        </h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Título *
            </label>
            <input
              {...register("title")}
              placeholder="Título da imagem"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-gray-700"
            />
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descrição
            </label>
            <textarea
              {...register("description")}
              placeholder="Descrição opcional"
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-gray-700"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              URL da Imagem *
            </label>
            <input
              {...register("image_url")}
              placeholder="https://exemplo.com/imagem.jpg"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-gray-700"
            />
            {errors.image_url && (
              <p className="text-red-500 text-sm mt-1">{errors.image_url.message}</p>
            )}
          </div>

          {/* Preview */}
          {imageUrl && (
            <div className="mt-2">
              <p className="text-sm text-gray-500 mb-1">Pré-visualização:</p>
              <img
                src={imageUrl}
                alt="preview"
                className="w-full h-48 object-cover rounded-lg border border-gray-200"
                onError={(e) => (e.currentTarget.style.display = "none")}
              />
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate("/gallery")}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg font-medium transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg font-medium transition disabled:opacity-50"
            >
              {isSubmitting ? "Salvando..." : id ? "Atualizar" : "Cadastrar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default GalleryFormPage;
