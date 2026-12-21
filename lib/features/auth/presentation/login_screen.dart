import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/classtrak_scaffold.dart';
import '../../dashboards/presentation/dashboard_router.dart';
import '../data/auth_repository.dart';
import '../domain/user_models.dart';

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  LoginRole _selectedRole = LoginRole.student;
  final _identifierController = TextEditingController(text: 'UCC/2024/001');
  final _pinController = TextEditingController(text: 'S123');
  String? _error;

  void _onRoleChanged(LoginRole role) {
    setState(() {
      _selectedRole = role;
      _error = null;
      switch (role) {
        case LoginRole.student:
          _identifierController.text = 'UCC/2024/001';
          _pinController.text = 'S123';
          break;
        case LoginRole.lecturer:
          _identifierController.text = '0550000004';
          _pinController.text = 'L123';
          break;
        case LoginRole.hod:
          _identifierController.text = '0550000002';
          _pinController.text = 'H123';
          break;
        case LoginRole.deanOfFaculty:
          _identifierController.text = '0550000001';
          _pinController.text = 'D123';
          break;
        case LoginRole.departmentAdminSecretary:
          _identifierController.text = '0550000003';
          _pinController.text = 'A123';
          break;
      }
    });
  }

  void _handleLogin() {
    final repo = ref.read(authRepositoryProvider);
    final user = repo.login(
      role: _selectedRole,
      identifier: _identifierController.text,
      pin: _pinController.text,
      deviceId: 'LOCAL_DEVICE_01',
    );
    if (user == null) {
      setState(() => _error = 'Invalid credentials or 4-char alphanumeric PIN.');
      return;
    }
    ref.read(currentUserProvider.notifier).state = user;
    Navigator.of(context).pushReplacement(
      MaterialPageRoute(builder: (_) => DashboardRouter(user: user)),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isStudent = _selectedRole == LoginRole.student;
    return ClassTrakScaffold(
      title: 'Sign In',
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Text(
              AppConstants.tagline,
              style: TextStyle(
                fontSize: 15,
                fontWeight: FontWeight.w600,
                color: AppColors.darkBlue,
              ),
            ),
            const SizedBox(height: 16),
            const Text('Select Login Role (5 Roles Only)',
                style: TextStyle(fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            DropdownButtonFormField<LoginRole>(
              value: _selectedRole,
              items: LoginRole.values
                  .map((r) => DropdownMenuItem(value: r, child: Text(r.label)))
                  .toList(),
              onChanged: (r) => r != null ? _onRoleChanged(r) : null,
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _identifierController,
              decoration: InputDecoration(
                labelText: isStudent ? 'Index Number' : 'Phone Number',
                hintText: isStudent ? 'e.g. UCC/2024/001' : 'e.g. 0550000004',
              ),
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _pinController,
              maxLength: 4,
              obscureText: true,
              decoration: const InputDecoration(
                labelText: '4-Character Alphanumeric PIN',
                hintText: 'e.g. K7M2',
              ),
            ),
            if (_error != null) ...[
              const SizedBox(height: 8),
              Text(_error!, style: const TextStyle(color: AppColors.danger)),
            ],
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: _handleLogin,
              child: const Text('LOGIN'),
            ),
          ],
        ),
      ),
    );
  }
}
