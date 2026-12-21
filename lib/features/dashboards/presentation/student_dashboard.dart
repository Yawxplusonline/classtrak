import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/classtrak_scaffold.dart';
import '../../attendance/presentation/qr_attendance_screen.dart';
import '../../auth/domain/user_models.dart';
import '../../auth/presentation/profile_setup_screen.dart';
import '../../ca/presentation/ca_sheet_screen.dart';
import '../../chat/presentation/chat_list_screen.dart';

class StudentDashboard extends StatelessWidget {
  final AppUser user;
  const StudentDashboard({super.key, required this.user});

  @override
  Widget build(BuildContext context) {
    return ClassTrakScaffold(
      title: 'Student Dashboard',
      showLogout: true,
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            color: AppColors.darkBlue,
            child: ListTile(
              title: Text(user.name,
                  style: const TextStyle(color: AppColors.white, fontWeight: FontWeight.bold)),
              subtitle: Text('${user.indexNumber} • ${user.programme} L${user.level}',
                  style: const TextStyle(color: AppColors.white)),
              trailing: Chip(
                backgroundColor: AppColors.yellow,
                label: Text(user.badgeText,
                    style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 11)),
              ),
            ),
          ),
          const SizedBox(height: 12),
          ListTile(
            leading: const Icon(Icons.qr_code_scanner, color: AppColors.green),
            title: const Text('Scan Attendance QR'),
            subtitle: const Text('GPS 50-100m & 3s Rotating Token'),
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(
                builder: (_) => QrAttendanceScreen(isLecturer: false, userId: user.id),
              ),
            ),
          ),
          ListTile(
            leading: const Icon(Icons.calculate, color: AppColors.green),
            title: const Text('Live CA (Out of 40)'),
            subtitle: const Text('Current: 32.8 / 40'),
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => const CaSheetScreen(canEdit: false)),
            ),
          ),
          ListTile(
            leading: const Icon(Icons.chat, color: AppColors.green),
            title: const Text('1-to-1 Chats'),
            subtitle: const Text('Role-based messaging'),
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => ChatListScreen(currentUser: user)),
            ),
          ),
          ListTile(
            leading: const Icon(Icons.person, color: AppColors.green),
            title: const Text('Profile Setup'),
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => ProfileSetupScreen(user: user)),
            ),
          ),
        ],
      ),
    );
  }
}
