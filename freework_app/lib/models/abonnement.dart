class Abonnement {
  final int id;
  final int utilisateurId;
  final String userType;
  final String type;
  final String dateDebut;
  final String dateFin;
  final int prix;
  final bool actif;
  final String? recuImage;
  final String statutPaiement;

  Abonnement({
    required this.id,
    required this.utilisateurId,
    required this.userType,
    required this.type,
    required this.dateDebut,
    required this.dateFin,
    required this.prix,
    required this.actif,
    this.recuImage,
    required this.statutPaiement,
  });

  factory Abonnement.fromJson(Map<String, dynamic> json) {
    return Abonnement(
      id: json['id'],
      utilisateurId: json['utilisateur_id'],
      userType: json['user_type'],
      type: json['type'],
      dateDebut: json['date_debut'],
      dateFin: json['date_fin'],
      prix: json['prix'],
      actif: json['actif'] == 1 || json['actif'] == true,
      recuImage: json['recu_image'],
      statutPaiement: json['statut_paiement'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'utilisateur_id': utilisateurId,
      'user_type': userType,
      'type': type,
      'date_debut': dateDebut,
      'date_fin': dateFin,
      'prix': prix,
      'actif': actif,
      'recu_image': recuImage,
      'statut_paiement': statutPaiement,
    };
  }
}
