import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/classtrak_scaffold.dart';
import '../../auth/domain/user_models.dart';
import '../../chat/presentation/chat_list_screen.dart';

class AdminDashboard extends StatelessWidget {
  final AppUser user;
  const AdminDashboard({super.key, required this.user});

  @override
  Widget build(BuildContext context) {
    return ClassTrakScaffold(
      title: 'Department Admin / Secretary',
      showLogout: true,
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            color: AppColors.darkBlue,
            child: ListTile(
              title: Text(user.name,
                  style: const TextStyle(color: AppColors.white, fontWeight: FontWeight.bold)),
              subtitle: const Text('Role: Department Admin / Secretary (Cannot change CA)',
                  style: TextStyle(color: AppColors.yellow)),
            ),
          ),
          const ListTile(
            leading: Icon(Icons.person_add, color: AppColors.green),
            title: Text('Add Student / Lecturer / Programme / Class'),
          ),
          const ListTile(
            leading: Icon(Icons.schedule, color: AppColors.green),
            title: Text('Upload Timetable'),
          ),
          const ListTile(
            leading: Icon(Icons.campaign, color: AppColors.green),
            title: Text('Broadcast on behalf of HOD'),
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
