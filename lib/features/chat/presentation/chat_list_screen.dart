import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/classtrak_scaffold.dart';
import '../../auth/data/auth_repository.dart';
import '../../auth/domain/user_models.dart';
import '../domain/chat_permission_service.dart';

class ChatListScreen extends ConsumerWidget {
  final AppUser currentUser;
  const ChatListScreen({super.key, required this.currentUser});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final users = ref
        .read(authRepositoryProvider)
        .allUsers
        .where((u) => u.id != currentUser.id)
        .toList();

    return ClassTrakScaffold(
      title: '1-to-1 Chats',
      body: ListView.builder(
        padding: const EdgeInsets.all(12),
        itemCount: users.length,
        itemBuilder: (_, i) {
          final target = users[i];
          final perm = ChatPermissionService.canStartChat(currentUser, target);
          return Card(
            child: ListTile(
              leading: CircleAvatar(
                backgroundColor: AppColors.darkBlue,
                child: Text(target.name[0], style: const TextStyle(color: AppColors.white)),
              ),
              title: Text(target.name),
              subtitle: Text(target.badgeText),
              trailing: Icon(
                perm.allowed ? Icons.chat : Icons.lock,
                color: perm.allowed ? AppColors.green : AppColors.danger,
              ),
              onTap: () {
                if (!perm.allowed) {
                  showDialog(
                    context: context,
                    builder: (_) => AlertDialog(
                      title: const Text('Chat Restricted'),
                      content: Text(perm.blockReason ?? 'Not permitted'),
                      actions: [
                        TextButton(
                          onPressed: () => Navigator.pop(context),
                          child: const Text('OK'),
                        ),
                      ],
                    ),
                  );
                  return;
                }
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text('Opened 1-to-1 chat with ${target.name}')),
                );
              },
            ),
          );
        },
      ),
    );
  }
}
