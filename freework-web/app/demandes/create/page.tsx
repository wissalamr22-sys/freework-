"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { Briefcase, Calendar, DollarSign, AlignLeft, Send, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function CreateDemandePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    description: "",
    budget: "",
    deadline: "",
    date_expiration: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await api.post("/demandes", {
        description: formData.description,
        budget: formData.budget ? parseFloat(formData.budget) : null,
        deadline: formData.deadline || null,
        date_expiration: formData.date_expiration || null,
      });

      router.push("/client/dashboard");
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.message ||
        "Une erreur est survenue lors de la création du projet."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <Link href="/client/dashboard" className="flex items-center text-indigo-600 hover:text-indigo-800 mb-6 font-medium transition">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Retour au Dashboard
        </Link>
        
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 px-8 py-10 text-white">
            <h1 className="text-3xl font-extrabold flex items-center">
              <Briefcase className="w-8 h-8 mr-3 opacity-90" />
              Publier un nouveau projet
            </h1>
            <p className="mt-2 text-indigo-100 text-lg">
              Décrivez votre besoin et trouvez le freelancer idéal.
            </p>
          </div>

          <div className="px-8 py-10">
            {error && (
              <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
                <p className="text-red-700 text-sm font-medium">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center">
                    <AlignLeft className="w-4 h-4 mr-2 text-gray-400" />
                    Description du projet *
                  </div>
                </label>
                <textarea
                  name="description"
                  required
                  rows={6}
                  minLength={20}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none resize-none"
                  placeholder="Décrivez en détail ce que vous recherchez, les compétences nécessaires, etc. (Minimum 20 caractères)"
                  value={formData.description}
                  onChange={handleChange}
                ></textarea>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 mr-2 text-gray-400" />
                      Budget estimé (DZD)
                    </div>
                  </label>
                  <input
                    type="number"
                    name="budget"
                    min="0"
                    step="0.01"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                    placeholder="Ex: 50000"
                    value={formData.budget}
                    onChange={handleChange}
                  />
                  <p className="text-xs text-gray-500 mt-1">Optionnel. Laissez vide pour un budget à négocier.</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                      Date limite de réalisation
                    </div>
                  </label>
                  <input
                    type="date"
                    name="deadline"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                    value={formData.deadline}
                    onChange={handleChange}
                  />
                  <p className="text-xs text-gray-500 mt-1">Quand le projet doit-il être terminé ?</p>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                      Expiration de l'offre
                    </div>
                  </label>
                  <input
                    type="date"
                    name="date_expiration"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                    value={formData.date_expiration}
                    onChange={handleChange}
                  />
                  <p className="text-xs text-gray-500 mt-1">Optionnel. Date après laquelle les freelancers ne pourront plus postuler.</p>
                </div>
              </div>

              <div className="pt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center items-center py-4 px-4 border border-transparent rounded-xl shadow-md text-lg font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                  ) : (
                    <>
                      <Send className="w-5 h-5 mr-2" />
                      Publier le projet
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
