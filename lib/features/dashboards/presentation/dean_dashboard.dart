import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/classtrak_scaffold.dart';
import '../../auth/domain/user_models.dart';
import '../../chat/presentation/chat_list_screen.dart';

class DeanDashboard extends StatelessWidget {
  final AppUser user;
  const DeanDashboard({super.key, required this.user});

  @override
  Widget build(BuildContext context) {
    return ClassTrakScaffold(
      title: 'Dean of Faculty Dashboard',
      showLogout: true,
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            color: AppColors.darkBlue,
            child: ListTile(
              title: Text(user.name,
                  style: const TextStyle(color: AppColors.white, fontWeight: FontWeight.bold)),
              subtitle: Text('Faculty: ${user.faculty ?? "All"}',
                  style: const TextStyle(color: AppColors.yellow)),
            ),
          ),
          const ListTile(
            leading: Icon(Icons.leaderboard, color: AppColors.green),
            title: Text('Faculty Totals & Department Ranking'),
            subtitle: Text('1,420 Students • 4 Departments'),
          ),
          const ListTile(
            leading: Icon(Icons.campaign, color: AppColors.green),
            title: Text('Broadcast to Faculty'),
          ),
          ListTile(
            leading: const Icon(Icons.chat, color: AppColors.green),
            title: const Text('1-to-1 Chats'),
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => ChatListScreen(currentUser: user)),
            ),
          ),
        ],
      ),
    );
  }
}
