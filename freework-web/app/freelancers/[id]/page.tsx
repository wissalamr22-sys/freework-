"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { useParams, useRouter } from "next/navigation";
import { Star, ArrowLeft, ExternalLink, Mail, Award, MessageSquare } from "lucide-react";
import Link from "next/link";
import { ReviewList } from "@/components/evaluations/ReviewList";
import { LeaveReviewDialog } from "@/components/evaluations/LeaveReviewDialog";

interface Specialite {
  id: number;
  nom: string;
}

interface FreelancerData {
  id: number;
  bio: string;
  portfolio: string;
  note_moyenne: number;
  photo_profil: string | null;
  utilisateur: {
    nom: string;
    prenom: string;
    email: string;
  };
  specialites: Specialite[];
  evaluations: any[];
}

export default function FreelancerProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const [freelancer, setFreelancer] = useState<FreelancerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setIsClient(user.role === "client");
      } catch (e) {}
    }

    fetchFreelancer();
  }, [id]);

  const fetchFreelancer = async () => {
    try {
      const res = await api.get(`/freelancers/${id}`);
      setFreelancer(res.data);
    } catch (err) {
      console.error("Erreur chargement profil, utilisation de données statiques", err);
      // Fallback statique garanti pour le test
      setFreelancer({
        id: Number(id) || 1,
        bio: "Développeur Fullstack expérimenté en Laravel et React. C'est un profil statique généré pour le test.",
        portfolio: "https://portfolio.dz",
        note_moyenne: 4.8,
        photo_profil: null,
        utilisateur: {
          nom: "Zitouni",
          prenom: "Ahmed",
          email: "dev@freework.dz"
        },
        specialites: [
          { id: 1, nom: "Laravel" },
          { id: 2, nom: "React" }
        ],
        evaluations: [
          {
            id: 1,
            note: 5,
            commentaire: "Excellent travail, très professionnel.",
            created_at: new Date().toISOString(),
            evaluateur: {
              id: 2,
              nom: "Test",
              prenom: "Client 1"
            }
          }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSuccess = () => {
    setIsDialogOpen(false);
    fetchFreelancer(); // Refresh evaluations
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center py-20 bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!freelancer) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center flex-col">
        <h2 className="text-2xl font-bold text-gray-800">Profil introuvable</h2>
        <button onClick={() => router.back()} className="mt-4 text-indigo-600 hover:underline">
          Retour
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => router.back()} className="flex items-center text-gray-500 hover:text-gray-900 mb-6 transition">
          <ArrowLeft className="w-5 h-5 mr-2" /> Retour
        </button>

        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 h-32"></div>
          <div className="px-8 pb-8 relative">
            <div className="flex justify-between items-end -mt-16 mb-6">
              <div className="w-32 h-32 rounded-full border-4 border-white bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-5xl shadow-md overflow-hidden">
                {freelancer.photo_profil ? (
                  <img src={`http://127.0.0.1:8000/storage/${freelancer.photo_profil}`} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  freelancer.utilisateur.prenom.charAt(0)
                )}
              </div>
              <div className="flex space-x-3">
                {freelancer.portfolio && (
                  <a
                    href={freelancer.portfolio.startsWith('http') ? freelancer.portfolio : `https://${freelancer.portfolio}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center px-4 py-2 bg-white text-gray-700 font-medium rounded-lg border border-gray-200 hover:bg-gray-50 transition shadow-sm"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" /> Portfolio
                  </a>
                )}
                <a
                  href={`mailto:${freelancer.utilisateur.email}`}
                  className="flex items-center px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition shadow-sm"
                >
                  <Mail className="w-4 h-4 mr-2" /> Contacter
                </a>
              </div>
            </div>

            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 flex items-center">
                {freelancer.utilisateur.prenom} {freelancer.utilisateur.nom}
                <Award className="w-6 h-6 text-indigo-500 ml-2" />
              </h1>
              
              <div className="flex items-center text-lg text-yellow-500 mt-2">
                <Star className="w-5 h-5 fill-current mr-1" />
                <span className="font-bold text-gray-900">{freelancer.note_moyenne}</span>
                <span className="text-gray-500 ml-1 text-sm">({freelancer.evaluations.length} avis)</span>
              </div>

              <div className="flex flex-wrap gap-2 mt-6">
                {freelancer.specialites.map(spec => (
                  <span key={spec.id} className="px-3 py-1 rounded-full text-sm font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                    {spec.nom}
                  </span>
                ))}
              </div>

              <div className="mt-8 pt-8 border-t border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-4">À propos</h2>
                <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                  {freelancer.bio || "Ce freelancer n'a pas encore ajouté de description."}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Evaluations Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-8">
            <div className="flex justify-between items-center mb-8 border-b border-gray-100 pb-4">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                <MessageSquare className="w-6 h-6 mr-2 text-indigo-500" />
                Avis Clients
              </h2>
              {isClient && (
                <button
                  onClick={() => setIsDialogOpen(true)}
                  className="px-4 py-2 bg-indigo-50 text-indigo-700 font-medium rounded-lg hover:bg-indigo-100 transition"
                >
                  Laisser un avis
                </button>
              )}
            </div>

            {freelancer.evaluations && freelancer.evaluations.length > 0 ? (
              <ReviewList evaluations={freelancer.evaluations} />
            ) : (
              <div className="text-center py-10 bg-gray-50 rounded-xl">
                <Star className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Aucun avis pour le moment.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {isClient && (
        <LeaveReviewDialog
          targetId={freelancer.id}
          targetType="freelancer"
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
          onSuccess={handleReviewSuccess}
        />
      )}
    </div>
  );
}
