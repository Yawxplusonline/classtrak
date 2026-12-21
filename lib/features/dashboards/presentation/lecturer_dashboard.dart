import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/classtrak_scaffold.dart';
import '../../attendance/presentation/qr_attendance_screen.dart';
import '../../auth/domain/user_models.dart';
import '../../ca/presentation/ca_sheet_screen.dart';
import '../../chat/presentation/chat_list_screen.dart';

class LecturerDashboard extends StatelessWidget {
  final AppUser user;
  const LecturerDashboard({super.key, required this.user});

  @override
  Widget build(BuildContext context) {
    return ClassTrakScaffold(
      title: 'Lecturer Dashboard',
      showLogout: true,
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            color: AppColors.darkBlue,
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(user.name,
                      style: const TextStyle(
                          color: AppColors.white, fontSize: 18, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 6),
                  const Text('Total Students: 120 • Male: 72 • Female: 48',
                      style: TextStyle(color: AppColors.yellow)),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          ListTile(
            leading: const Icon(Icons.qr_code, color: AppColors.green),
            title: const Text('Start QR Attendance'),
            subtitle: const Text('GPS Inside Hall Required • 3s Refresh'),
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(
                builder: (_) => QrAttendanceScreen(isLecturer: true, userId: user.id),
              ),
            ),
          ),
          ListTile(
            leading: const Icon(Icons.edit_note, color: AppColors.green),
            title: const Text('CA Sheet & Components'),
            subtitle: const Text('Add/Edit/Remove components, Auto-recalculate to 40'),
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => const CaSheetScreen(canEdit: true)),
            ),
          ),
          ListTile(
            leading: const Icon(Icons.chat, color: AppColors.green),
            title: const Text('1-to-1 Chats'),
            subtitle: const Text('Message any Student, Executive, or Lecturer'),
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
