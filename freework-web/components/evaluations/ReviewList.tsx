'use client';

import { useState, useEffect } from 'react';
import { Star, User } from 'lucide-react';
import api from '@/lib/api';

interface Evaluation {
  id: number;
  note: number;
  commentaire: string | null;
  date_evaluation: string;
  client: {
    utilisateur: {
      nom: string;
      prenom?: string;
    }
  }
}

export function ReviewList({ freelancerId }: { freelancerId: number }) {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvaluations = async () => {
      try {
        const response = await api.get(`/evaluations/freelancer/${freelancerId}`);
        setEvaluations(response.data);
      } catch (err: any) {
        setError('Impossible de charger les avis.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvaluations();
  }, [freelancerId]);

  if (loading) return <div className="animate-pulse flex space-x-4"><div className="h-4 bg-gray-200 rounded w-1/4"></div></div>;
  if (error) return <div className="text-red-500">{error}</div>;

  if (evaluations.length === 0) {
    return <div className="text-gray-500 italic">Aucun avis pour le moment.</div>;
  }

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold">Avis des clients ({evaluations.length})</h3>
      <div className="grid gap-4">
        {evaluations.map((evaluation) => (
          <div key={evaluation.id} className="p-4 border rounded-xl shadow-sm bg-white hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-gray-500" />
                </div>
                <div>
                  <p className="font-semibold">{evaluation.client.utilisateur.prenom} {evaluation.client.utilisateur.nom}</p>
                  <p className="text-xs text-gray-400">{evaluation.date_evaluation}</p>
                </div>
              </div>
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-4 h-4 ${i < evaluation.note ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} 
                  />
                ))}
              </div>
            </div>
            {evaluation.commentaire && (
              <p className="text-gray-700 mt-3">{evaluation.commentaire}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
