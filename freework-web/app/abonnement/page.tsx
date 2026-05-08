'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import { CheckCircle2, Upload, Star, Zap, CreditCard } from 'lucide-react';

export default function AbonnementPage() {
  const searchParams = useSearchParams();
  const [abonnement, setAbonnement] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [chargilyLoading, setChargilyLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  useEffect(() => {
    fetchAbonnement();
    
    if (searchParams.get('success') === '1') {
      setMessage({ type: 'success', text: 'Paiement en ligne réussi ! Votre abonnement est activé.' });
    } else if (searchParams.get('success') === '0') {
      setMessage({ type: 'error', text: 'Le paiement en ligne a échoué ou a été annulé.' });
    }
  }, [searchParams]);

  const fetchAbonnement = async () => {
    try {
      const res = await api.get('/abonnements');
      setAbonnement(res.data.abonnement);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    setMessage(null);

    const formData = new FormData();
    formData.append('recu', file);

    try {
      const res = await api.post('/abonnements/payer', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMessage({ type: 'success', text: res.data.message });
      fetchAbonnement();
      setFile(null);
    } catch (err: any) {
      setMessage({ 
        type: 'error', 
        text: err.response?.data?.message || 'Erreur lors du traitement du reçu.' 
      });
    } finally {
      setUploading(false);
    }
  };

  const handleChargilyPayment = async (planType: 'plus' | 'premium') => {
    setChargilyLoading(true);
    setMessage(null);
    try {
      const baseUrl = window.location.origin;
      const res = await api.post('/chargily/checkout', {
        type: planType,
        success_url: `${baseUrl}/abonnement?success=1`,
        failure_url: `${baseUrl}/abonnement?success=0`
      });
      
      if (res.data.checkout_url) {
        window.location.href = res.data.checkout_url;
      }
    } catch (err: any) {
      setMessage({ 
        type: 'error', 
        text: err.response?.data?.message || 'Erreur d\'initialisation du paiement Chargily.' 
      });
      setChargilyLoading(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Chargement...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">
          Passez à la vitesse supérieure
        </h1>
        <p className="mt-4 text-xl text-gray-500">
          Choisissez l'abonnement qui correspond à vos ambitions sur Freework DZ.
        </p>
      </div>

      {abonnement?.actif && (
        <div className="mb-12 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white shadow-xl flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold flex items-center">
              <Star className="mr-2 text-yellow-300" /> Plan {abonnement.type.toUpperCase()} Actif
            </h2>
            <p className="mt-2 text-blue-100">
              Valable jusqu'au {abonnement.date_fin}
            </p>
          </div>
          <div className="hidden sm:block">
            <span className="bg-white text-blue-600 text-sm font-bold px-4 py-2 rounded-full uppercase tracking-wide">
              Abonné
            </span>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-8 mb-16">
        {/* Plan Plus */}
        <div className="border border-gray-200 rounded-2xl shadow-sm p-8 bg-white flex flex-col relative overflow-hidden">
          <h3 className="text-2xl font-semibold text-gray-900">Plus</h3>
          <p className="mt-4 text-gray-500 flex-grow">L'essentiel pour démarrer et trouver vos premiers clients.</p>
          <div className="mt-6 text-5xl font-extrabold text-gray-900">300<span className="text-2xl font-medium text-gray-500"> DA/mois</span></div>
          <ul className="mt-8 space-y-4">
            <li className="flex items-center"><CheckCircle2 className="text-green-500 mr-3 w-5 h-5" /> Candidatures illimitées</li>
            <li className="flex items-center"><CheckCircle2 className="text-green-500 mr-3 w-5 h-5" /> Badge de vérification</li>
          </ul>
        </div>

        {/* Plan Premium */}
        <div className="border-2 border-indigo-600 rounded-2xl shadow-xl p-8 bg-white flex flex-col relative overflow-hidden transform md:-translate-y-4">
          <div className="absolute top-0 right-0 bg-indigo-600 text-white px-4 py-1 text-sm font-bold rounded-bl-lg">
            POPULAIRE
          </div>
          <h3 className="text-2xl font-semibold text-indigo-600 flex items-center">Premium <Zap className="ml-2 w-5 h-5" /></h3>
          <p className="mt-4 text-gray-500 flex-grow">Visibilité maximale pour les professionnels établis.</p>
          <div className="mt-6 text-5xl font-extrabold text-gray-900">500<span className="text-2xl font-medium text-gray-500"> DA/mois</span></div>
          <ul className="mt-8 space-y-4">
            <li className="flex items-center"><CheckCircle2 className="text-indigo-600 mr-3 w-5 h-5" /> Tous les avantages Plus</li>
            <li className="flex items-center"><CheckCircle2 className="text-indigo-600 mr-3 w-5 h-5" /> Profil mis en avant (Top 10)</li>
            <li className="flex items-center"><CheckCircle2 className="text-indigo-600 mr-3 w-5 h-5" /> Support prioritaire</li>
          </ul>
        </div>
      </div>

      <div className="bg-gray-50 rounded-2xl p-8 border border-gray-200">
        <h3 className="text-2xl font-bold text-gray-900 mb-4">Paiement par CCP</h3>
        <p className="text-gray-600 mb-6">
          Envoyez le montant (300 DA ou 500 DA) au compte <strong>CCP: 12345678 Clé 99</strong> à l'ordre de Freework DZ. Ensuite, téléversez votre reçu ci-dessous. Notre intelligence artificielle s'occupe de l'activation immédiate !
        </p>

        {message && (
          <div className={`p-4 rounded-lg mb-6 ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleUpload} className="space-y-4">
          <div className="flex items-center justify-center w-full">
            <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-48 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-white hover:bg-gray-50 transition">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-10 h-10 text-gray-400 mb-3" />
                <p className="mb-2 text-sm text-gray-500">
                  <span className="font-semibold">Cliquez pour ajouter</span> ou glissez-déposez
                </p>
                <p className="text-xs text-gray-500">JPG, PNG (Max 5MB)</p>
              </div>
              <input 
                id="dropzone-file" 
                type="file" 
                className="hidden" 
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>
          
          {file && <p className="text-sm text-gray-600">Fichier sélectionné : {file.name}</p>}

          <button
            type="submit"
            disabled={!file || uploading}
            className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? 'Analyse du reçu par IA...' : 'Confirmer le paiement'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl p-8 border border-gray-200 mt-8 shadow-sm">
        <div className="flex items-center mb-4">
          <CreditCard className="w-8 h-8 text-blue-600 mr-3" />
          <h3 className="text-2xl font-bold text-gray-900">Paiement en Ligne (EDAHABIA / CIB)</h3>
        </div>
        <p className="text-gray-600 mb-6">
          Payez instantanément et en toute sécurité via Chargily Pay. L'activation de l'abonnement est immédiate après le paiement.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => handleChargilyPayment('plus')}
            disabled={chargilyLoading}
            className="flex-1 bg-gray-900 text-white font-bold py-3 px-4 rounded-lg hover:bg-gray-800 transition disabled:opacity-50 flex justify-center items-center"
          >
            Payer Plan Plus (300 DA)
          </button>
          <button
            onClick={() => handleChargilyPayment('premium')}
            disabled={chargilyLoading}
            className="flex-1 bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 flex justify-center items-center"
          >
            Payer Plan Premium (500 DA)
          </button>
        </div>
      </div>
    </div>
  );
}
