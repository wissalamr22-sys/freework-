"use client"
import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import api from "@/lib/api"
import { motion } from "framer-motion"

export default function EvaluationPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [freelancerId, setFreelancerId] = useState<number>(1)
  const [freelancerNom, setFreelancerNom] = useState<string>("Test Freelancer")
  const [note, setNote] = useState<number>(0)
  const [commentaire, setCommentaire] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    const fid = searchParams.get("freelancerId")
    const fnom = searchParams.get("freelancerNom")
    if (fid) setFreelancerId(parseInt(fid))
    if (fnom) setFreelancerNom(fnom)
  }, [searchParams])

  const getRatingText = (rating: number) => {
    switch (rating) {
      case 1: return 'Très mauvais'
      case 2: return 'Mauvais'
      case 3: return 'Moyen'
      case 4: return 'Bien'
      case 5: return 'Excellent'
      default: return 'Appuyez sur une étoile'
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (note === 0) {
      setError("Veuillez sélectionner une note")
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await api.post("/evaluations", {
        freelancer_id: freelancerId,
        note: note,
        commentaire: commentaire.trim() || undefined
      })

      if (response.data.success) {
        setSuccess(true)
        setTimeout(() => {
          router.back()
        }, 2000)
      } else {
        setError(response.data.message || "Une erreur s'est produite")
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Erreur de connexion")
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-10 rounded-2xl shadow-xl text-center max-w-sm w-full"
        >
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Évaluation envoyée</h2>
          <p className="text-gray-600">Merci pour votre retour ! Redirection...</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-[#1E3A8A] px-6 py-4">
          <h1 className="text-xl font-bold text-white">Évaluer {freelancerNom}</h1>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="mb-6 bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-100 flex items-start">
              <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          <div className="mb-8 text-center">
            <label className="block text-sm font-semibold text-gray-500 mb-4 tracking-wider uppercase">
              Note globale
            </label>
            <div className="flex justify-center gap-2 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setNote(star)}
                  className="focus:outline-none transition-transform hover:scale-110"
                >
                  <svg 
                    className={`w-12 h-12 ${note >= star ? 'text-[#FFB74D]' : 'text-gray-300'}`} 
                    fill="currentColor" 
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </button>
              ))}
            </div>
            <p className="text-gray-500 text-sm font-medium">{getRatingText(note)}</p>
          </div>

          <div className="mb-8">
            <label htmlFor="commentaire" className="block text-sm font-semibold text-gray-500 mb-2 tracking-wider uppercase">
              Commentaire (optionnel)
            </label>
            <textarea
              id="commentaire"
              rows={4}
              value={commentaire}
              onChange={(e) => setCommentaire(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#1E3A8A] focus:border-transparent transition-all resize-none text-gray-700"
              placeholder="Partagez votre expérience..."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1E3A8A] hover:bg-[#1e3a8a]/90 text-white font-semibold py-3.5 px-4 rounded-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center shadow-lg shadow-blue-900/20"
          >
            {loading ? (
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              "Envoyer l'évaluation"
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
