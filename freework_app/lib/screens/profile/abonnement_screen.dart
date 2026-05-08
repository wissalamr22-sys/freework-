import 'dart:io';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../../services/api_service.dart';
import '../../models/abonnement.dart';
import 'package:animate_do/animate_do.dart';
import 'package:url_launcher/url_launcher.dart';

class AbonnementScreen extends StatefulWidget {
  const AbonnementScreen({super.key});

  @override
  State<AbonnementScreen> createState() => _AbonnementScreenState();
}

class _AbonnementScreenState extends State<AbonnementScreen> {
  Abonnement? _currentAbonnement;
  bool _isLoading = true;
  File? _receiptImage;
  final ImagePicker _picker = ImagePicker();

  @override
  void initState() {
    super.initState();
    _loadAbonnement();
  }

  Future<void> _loadAbonnement() async {
    setState(() => _isLoading = true);
    final response = await ApiService.getAbonnement();
    if (response['success'] && response['abonnement'] != null) {
      setState(() {
        _currentAbonnement = Abonnement.fromJson(response['abonnement']);
      });
    }
    setState(() => _isLoading = false);
  }

  Future<void> _pickImage() async {
    final XFile? image = await _picker.pickImage(source: ImageSource.gallery);
    if (image != null) {
      setState(() {
        _receiptImage = File(image.path);
      });
    }
  }

  Future<void> _submitPayment() async {
    if (_receiptImage == null) return;
    
    setState(() => _isLoading = true);
    
    final response = await ApiService.payerAbonnement(_receiptImage!);
    
    if (mounted) {
      if (response['success']) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(response['message'] ?? 'Paiement réussi!'), backgroundColor: Colors.green),
        );
        _loadAbonnement(); // Reload to show new status
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(response['message'] ?? 'Erreur lors du paiement'), backgroundColor: Colors.red),
        );
      }
    }
    
    setState(() => _isLoading = false);
  }

  Future<void> _payWithChargily(String planType) async {
    setState(() => _isLoading = true);
    final response = await ApiService.checkoutChargily(planType);
    
    if (mounted) {
      if (response['success'] && response['checkout_url'] != null) {
        final url = Uri.parse(response['checkout_url']);
        if (await canLaunchUrl(url)) {
          await launchUrl(url, mode: LaunchMode.externalApplication);
        } else {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Impossible d\'ouvrir le lien de paiement'), backgroundColor: Colors.red),
          );
        }
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(response['message'] ?? 'Erreur d\'initialisation Chargily'), backgroundColor: Colors.red),
        );
      }
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Mon Abonnement', style: TextStyle(fontWeight: FontWeight.bold)),
      ),
      body: _isLoading 
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (_currentAbonnement != null && _currentAbonnement!.actif)
                    FadeInDown(
                      child: Container(
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          gradient: LinearGradient(
                            colors: _currentAbonnement!.type == 'premium' 
                                ? [Colors.orange.shade400, Colors.orange.shade700]
                                : [Colors.blue.shade400, Colors.blue.shade700],
                          ),
                          borderRadius: BorderRadius.circular(15),
                        ),
                        child: Column(
                          children: [
                            const Icon(Icons.star, color: Colors.white, size: 50),
                            const SizedBox(height: 10),
                            Text(
                              'Plan ${_currentAbonnement!.type.toUpperCase()}',
                              style: const TextStyle(color: Colors.white, fontSize: 24, fontWeight: FontWeight.bold),
                            ),
                            Text(
                              'Actif jusqu\'au ${_currentAbonnement!.dateFin}',
                              style: const TextStyle(color: Colors.white, fontSize: 16),
                            ),
                          ],
                        ),
                      ),
                    ),
                  
                  const SizedBox(height: 30),
                  
                  const Text('Nos Offres', style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 15),
                  
                  FadeInUp(
                    child: _buildPlanCard('Plus', '300 DA / mois', Colors.blue, 'Pour les utilisateurs réguliers.'),
                  ),
                  const SizedBox(height: 15),
                  FadeInUp(
                    delay: const Duration(milliseconds: 200),
                    child: _buildPlanCard('Premium', '500 DA / mois', Colors.orange, 'Visibilité maximale sur la plateforme.'),
                  ),

                  const SizedBox(height: 30),
                  
                  const Text('Payer en Ligne (EDAHABIA / CIB)', style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 15),
                  
                  Row(
                    children: [
                      Expanded(
                        child: ElevatedButton.icon(
                          onPressed: () => _payWithChargily('plus'),
                          icon: const Icon(Icons.credit_card, color: Colors.white),
                          label: const Text('Plus (300 DA)', style: TextStyle(color: Colors.white)),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: Colors.blue.shade800,
                            padding: const EdgeInsets.symmetric(vertical: 12),
                          ),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: ElevatedButton.icon(
                          onPressed: () => _payWithChargily('premium'),
                          icon: const Icon(Icons.credit_card, color: Colors.white),
                          label: const Text('Premium (500)', style: TextStyle(color: Colors.white)),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: Colors.orange.shade800,
                            padding: const EdgeInsets.symmetric(vertical: 12),
                          ),
                        ),
                      ),
                    ],
                  ),

                  const SizedBox(height: 30),
                  
                  const Text('Payer via CCP', style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
                  const Text('CCP: 12345678 Clé 99 - Freework DZ'),
                  const SizedBox(height: 15),
                  
                  GestureDetector(
                    onTap: _pickImage,
                    child: Container(
                      height: 150,
                      decoration: BoxDecoration(
                        border: Border.all(color: Colors.grey.shade400, style: BorderStyle.solid),
                        borderRadius: BorderRadius.circular(10),
                        color: Colors.grey.shade100,
                      ),
                      child: _receiptImage != null
                          ? Image.file(_receiptImage!, fit: BoxFit.cover)
                          : const Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Icon(Icons.upload_file, size: 40, color: Colors.grey),
                                Text('Appuyez pour uploader votre reçu', style: TextStyle(color: Colors.grey)),
                              ],
                            ),
                    ),
                  ),
                  
                  const SizedBox(height: 20),
                  
                  ElevatedButton(
                    onPressed: _receiptImage == null ? null : _submitPayment,
                    style: ElevatedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 15),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    ),
                    child: const Text('Envoyer pour vérification IA', style: TextStyle(fontSize: 16)),
                  ),
                ],
              ),
            ),
    );
  }

  Widget _buildPlanCard(String title, String price, MaterialColor color, String description) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      child: Padding(
        padding: const EdgeInsets.all(15),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(title, style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: color.shade700)),
                Text(price, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              ],
            ),
            const SizedBox(height: 8),
            Text(description, style: TextStyle(color: Colors.grey.shade700)),
          ],
        ),
      ),
    );
  }
}
