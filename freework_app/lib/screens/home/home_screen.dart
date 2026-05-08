import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../services/api_service.dart';
import '../../theme.dart';
import '../../providers/auth_provider.dart';
import '../auth/login_screen.dart';
import '../evaluations/evaluation_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  Map<String, dynamic>? _userData;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadUserData();
  }

  Future<void> _loadUserData() async {
    final authProvider = Provider.of<AuthProvider>(context, listen: false);
    
    // S'il y a déjà un utilisateur dans le provider (par ex. juste après le login), on l'utilise
    if (authProvider.user != null) {
      if (mounted) {
        setState(() {
          _userData = authProvider.user;
          _isLoading = false;
        });
      }
      return;
    }

    // Sinon, on tente de le récupérer depuis l'API
    final result = await ApiService.getMe();
    if (result['success']) {
      if (mounted) {
        setState(() {
          _userData = result['user'];
          _isLoading = false;
        });
      }
    } else {
      // Au lieu de déconnecter silencieusement, on affiche l'erreur (ou on peut choisir de rediriger plus tard)
      if (mounted) {
        setState(() {
          _userData = {
            'nom': 'Erreur: ${result['message']}', 
            'role': 'client'
          };
          _isLoading = false;
        });
        
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Erreur de session: ${result['message']}'),
            backgroundColor: Colors.red,
          )
        );
      }
    }
  }

  Future<void> _logout() async {
    final authProvider = Provider.of<AuthProvider>(context, listen: false);
    await authProvider.logout();
    
    if (mounted) {
      Navigator.pushReplacementNamed(context, '/login');
    }
  }

  @override
  Widget build(BuildContext context) {
    final authProvider = Provider.of<AuthProvider>(context);
    
    if (_isLoading) {
      return const Scaffold(
        backgroundColor: FreeWorkDZTheme.kBg,
        body: Center(
          child: CircularProgressIndicator(),
        ),
      );
    }

    return Scaffold(
      backgroundColor: FreeWorkDZTheme.kBg,
      appBar: AppBar(
        title: Text(
          'FreeWorkDZ',
          style: FreeWorkDZTheme.heading2Style.copyWith(color: FreeWorkDZTheme.kSurface),
        ),
        backgroundColor: FreeWorkDZTheme.kIndigoDark,
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: _logout,
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Welcome Card
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: [
                    FreeWorkDZTheme.kIndigo,
                    FreeWorkDZTheme.kIndigoMed,
                  ],
                ),
                borderRadius: BorderRadius.circular(20),
                boxShadow: [
                  BoxShadow(
                    color: FreeWorkDZTheme.kIndigo.withOpacity(0.2),
                    blurRadius: 10,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Bonjour,',
                    style: FreeWorkDZTheme.bodyLStyle.copyWith(
                      color: Colors.white70,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    _userData?['nom'] ?? 'User',
                    style: FreeWorkDZTheme.heading1Style.copyWith(
                      color: Colors.white,
                      fontSize: 28,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 6,
                    ),
                    decoration: BoxDecoration(
                      color: Colors.white.withOpacity(0.2),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Text(
                      _userData?['role'] == 'client' ? 'Client' : 'Freelancer',
                      style: FreeWorkDZTheme.bodyMStyle.copyWith(
                        color: Colors.white,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ],
              ),
            ),
            
            const SizedBox(height: 24),
            
            // Stats Cards
            Row(
              children: [
                Expanded(
                  child: _buildStatCard(
                    title: 'Projets',
                    value: '0',
                    icon: Icons.work_outline,
                    color: FreeWorkDZTheme.kIndigo,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: _buildStatCard(
                    title: 'En cours',
                    value: '0',
                    icon: Icons.timeline,
                    color: FreeWorkDZTheme.kIndigoMed,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: _buildStatCard(
                    title: 'Complétés',
                    value: '0',
                    icon: Icons.check_circle_outline,
                    color: FreeWorkDZTheme.kSuccess,
                  ),
                ),
              ],
            ),
            
            const SizedBox(height: 24),
            
            // Quick Actions
            Text(
              'Actions rapides',
              style: FreeWorkDZTheme.heading3Style,
            ),
            const SizedBox(height: 16),
            
            if (authProvider.isClient) ...[
              _buildActionButton(
                title: 'Publier un projet',
                subtitle: 'Créez une nouvelle demande',
                icon: Icons.add_circle_outline,
                color: FreeWorkDZTheme.kIndigo,
                onTap: () {
                  Navigator.pushNamed(context, '/create-demande');
                },
              ),
              const SizedBox(height: 12),
              _buildActionButton(
                title: 'Mes demandes',
                subtitle: 'Voir mes projets publiés',
                icon: Icons.folder_outlined,
                color: FreeWorkDZTheme.kIndigoMed,
                onTap: () {
                  Navigator.pushNamed(context, '/demandes');
                },
              ),
            ] else if (authProvider.isFreelancer) ...[
              _buildActionButton(
                title: 'Explorer les projets',
                subtitle: 'Trouvez votre prochain projet',
                icon: Icons.search,
                color: FreeWorkDZTheme.kIndigo,
                onTap: () {
                  Navigator.pushNamed(context, '/demandes');
                },
              ),
              const SizedBox(height: 12),
              _buildActionButton(
                title: 'Mes candidatures',
                subtitle: 'Voir mes propositions',
                icon: Icons.description_outlined,
                color: FreeWorkDZTheme.kIndigoMed,
                onTap: () {
                  Navigator.pushNamed(context, '/my-propositions');
                },
              ),
            ],
            
            const SizedBox(height: 12),
            
            _buildActionButton(
              title: 'Explorer les freelancers',
              subtitle: 'Découvrez des talents',
              icon: Icons.people_outline,
              color: FreeWorkDZTheme.kViolet,
              onTap: () {
                Navigator.pushNamed(context, '/freelancers');
              },
            ),

            const SizedBox(height: 12),
            
            _buildActionButton(
              title: 'Abonnements (Test)',
              subtitle: 'Voir la page des abonnements',
              icon: Icons.star_border_outlined,
              color: const Color(0xFFF59E0B), // Orange color
              onTap: () {
                Navigator.pushNamed(context, '/abonnement');
              },
            ),

            const SizedBox(height: 12),
            
            _buildActionButton(
              title: 'Évaluations (Test)',
              subtitle: 'Voir la page d\'évaluation',
              icon: Icons.rate_review_outlined,
              color: const Color(0xFF10B981), // Emerald green color
              onTap: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (context) => const EvaluationScreen(
                      freelancerId: 1,
                      freelancerNom: 'Test Freelancer',
                    ),
                  ),
                );
              },
            ),
            
            const SizedBox(height: 24),
            
            // Recent Activity
            Text(
              'Activité récente',
              style: FreeWorkDZTheme.heading3Style,
            ),
            const SizedBox(height: 16),
            
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: FreeWorkDZTheme.kSurface,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: FreeWorkDZTheme.kIndigoPale),
              ),
              child: Center(
                child: Column(
                  children: [
                    Icon(
                      Icons.inbox_outlined,
                      size: 48,
                      color: FreeWorkDZTheme.kText2.withOpacity(0.5),
                    ),
                    const SizedBox(height: 12),
                    Text(
                      'Aucune activité récente',
                      style: FreeWorkDZTheme.bodyLStyle.copyWith(
                        color: FreeWorkDZTheme.kText2,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStatCard({
    required String title,
    required String value,
    required IconData icon,
    required Color color,
  }) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: FreeWorkDZTheme.kSurface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: FreeWorkDZTheme.kIndigoPale),
      ),
      child: Column(
        children: [
          Icon(icon, color: color, size: 28),
          const SizedBox(height: 8),
          Text(
            value,
            style: FreeWorkDZTheme.heading2Style.copyWith(
              fontSize: 24,
              color: color,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            title,
            style: FreeWorkDZTheme.captionStyle,
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }

  Widget _buildActionButton({
    required String title,
    required String subtitle,
    required IconData icon,
    required Color color,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: FreeWorkDZTheme.kSurface,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: FreeWorkDZTheme.kIndigoPale),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: color.withOpacity(0.1),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(icon, color: color, size: 24),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: FreeWorkDZTheme.bodyLStyle.copyWith(
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    subtitle,
                    style: FreeWorkDZTheme.captionStyle,
                  ),
                ],
              ),
            ),
            Icon(
              Icons.arrow_forward_ios,
              size: 16,
              color: FreeWorkDZTheme.kText2,
            ),
          ],
        ),
      ),
    );
  }
}