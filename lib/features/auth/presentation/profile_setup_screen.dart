import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/widgets/classtrak_scaffold.dart';
import '../data/auth_repository.dart';
import '../domain/user_models.dart';

class ProfileSetupScreen extends ConsumerStatefulWidget {
  final AppUser user;
  const ProfileSetupScreen({super.key, required this.user});

  @override
  ConsumerState<ProfileSetupScreen> createState() => _ProfileSetupScreenState();
}

class _ProfileSetupScreenState extends ConsumerState<ProfileSetupScreen> {
  late String _programme;
  late String _level;
  late String _classSection;
  late StudentProfileRole _profileRole;

  @override
  void initState() {
    super.initState();
    _programme = widget.user.programme ?? AppConstants.programmes.first;
    _level = widget.user.level ?? AppConstants.levels.first;
    _classSection = widget.user.classSection ?? AppConstants.classes.first;
    _profileRole = widget.user.profileRole ?? StudentProfileRole.ordinaryStudent;
  }

  void _save() {
    final updated = widget.user.copyWith(
      programme: _programme,
      level: _level,
      classSection: _classSection,
      profileRole: _profileRole,
    );
    ref.read(authRepositoryProvider).updateUser(updated);
    ref.read(currentUserProvider.notifier).state = updated;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Profile updated: ${updated.badgeText}')),
    );
    Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    return ClassTrakScaffold(
      title: 'Profile Setup',
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text('Name: ${widget.user.name}',
                style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            if (widget.user.indexNumber != null)
              Text('Index (Locked): ${widget.user.indexNumber}'),
            const SizedBox(height: 16),
            DropdownButtonFormField<String>(
              value: _programme,
              decoration: const InputDecoration(labelText: 'Programme'),
              items: AppConstants.programmes
                  .map((p) => DropdownMenuItem(value: p, child: Text(p)))
                  .toList(),
              onChanged: (v) => setState(() => _programme = v!),
            ),
            const SizedBox(height: 12),
            DropdownButtonFormField<String>(
              value: _level,
              decoration: const InputDecoration(labelText: 'Level'),
              items: AppConstants.levels
                  .map((l) => DropdownMenuItem(value: l, child: Text('Level $l')))
                  .toList(),
              onChanged: (v) => setState(() => _level = v!),
            ),
            const SizedBox(height: 12),
            DropdownButtonFormField<String>(
              value: _classSection,
              decoration: const InputDecoration(labelText: 'Class'),
              items: AppConstants.classes
                  .map((c) => DropdownMenuItem(value: c, child: Text('Class $c')))
                  .toList(),
              onChanged: (v) => setState(() => _classSection = v!),
            ),
            if (widget.user.loginRole == LoginRole.student) ...[
              const SizedBox(height: 12),
              DropdownButtonFormField<StudentProfileRole>(
                value: _profileRole,
                decoration: const InputDecoration(labelText: 'Profile Role'),
                items: StudentProfileRole.values
                    .map((r) => DropdownMenuItem(value: r, child: Text(r.label)))
                    .toList(),
                onChanged: (v) => setState(() => _profileRole = v!),
              ),
            ],
            const SizedBox(height: 24),
            ElevatedButton(onPressed: _save, child: const Text('SAVE PROFILE')),
          ],
        ),
      ),
    );
  }
}
