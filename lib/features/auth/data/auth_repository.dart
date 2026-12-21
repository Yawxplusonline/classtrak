import 'dart:convert';
import 'package:crypto/crypto.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../domain/user_models.dart';

class AuthRepository {
  static String hashPin(String pin) {
    final bytes = utf8.encode('classtrak_salt_$pin');
    return sha256.convert(bytes).toString();
  }

  static bool isValidPin(String pin) {
    return RegExp(r'^[A-Za-z0-9]{4}$').hasMatch(pin);
  }

  final List<AppUser> _users = [
    AppUser(
      id: 'stu_1',
      name: 'Kwame Mensah',
      loginRole: LoginRole.student,
      profileRole: StudentProfileRole.ordinaryStudent,
      indexNumber: 'UCC/2024/001',
      phone: '0551000001',
      pinHash: hashPin('S123'),
      deviceId: 'DEV_001',
      programme: 'ITE',
      level: '100',
      classSection: 'E',
      faculty: 'Faculty of Science & Tech',
      department: 'Computer Science & IT',
      gender: 'M',
    ),
    AppUser(
      id: 'stu_2',
      name: 'Ama Serwaa',
      loginRole: LoginRole.student,
      profileRole: StudentProfileRole.courseRep,
      indexNumber: 'UCC/2024/002',
      phone: '0551000002',
      pinHash: hashPin('C123'),
      deviceId: 'DEV_002',
      programme: 'ITE',
      level: '100',
      classSection: 'E',
      faculty: 'Faculty of Science & Tech',
      department: 'Computer Science & IT',
      gender: 'F',
    ),
    AppUser(
      id: 'stu_3',
      name: 'Kofi Boateng',
      loginRole: LoginRole.student,
      profileRole: StudentProfileRole.ec,
      indexNumber: 'UCC/2024/003',
      phone: '0551000003',
      pinHash: hashPin('E123'),
      deviceId: 'DEV_003',
      programme: 'ITE',
      level: '100',
      classSection: 'E',
      faculty: 'Faculty of Science & Tech',
      department: 'Computer Science & IT',
      gender: 'M',
    ),
    AppUser(
      id: 'lec_1',
      name: 'Dr. Yaw Osei',
      loginRole: LoginRole.lecturer,
      phone: '0550000004',
      pinHash: hashPin('L123'),
      deviceId: 'DEV_004',
      programme: 'ITE',
      faculty: 'Faculty of Science & Tech',
      department: 'Computer Science & IT',
      gender: 'M',
    ),
    AppUser(
      id: 'hod_1',
      name: 'Prof. Abena Danso',
      loginRole: LoginRole.hod,
      phone: '0550000002',
      pinHash: hashPin('H123'),
      deviceId: 'DEV_005',
      faculty: 'Faculty of Science & Tech',
      department: 'Computer Science & IT',
      gender: 'F',
    ),
    AppUser(
      id: 'dean_1',
      name: 'Prof. Kojo Appiah',
      loginRole: LoginRole.deanOfFaculty,
      phone: '0550000001',
      pinHash: hashPin('D123'),
      deviceId: 'DEV_006',
      faculty: 'Faculty of Science & Tech',
      gender: 'M',
    ),
    AppUser(
      id: 'admin_1',
      name: 'Akosua Frimpong',
      loginRole: LoginRole.departmentAdminSecretary,
      phone: '0550000003',
      pinHash: hashPin('A123'),
      deviceId: 'DEV_007',
      faculty: 'Faculty of Science & Tech',
      department: 'Computer Science & IT',
      gender: 'F',
    ),
  ];

  List<AppUser> get allUsers => List.unmodifiable(_users);

  /// One Phone = One Account. Logging in with a new deviceId replaces the old one
  /// and logs out the first phone.
  AppUser? login({
    required LoginRole role,
    required String identifier,
    required String pin,
    required String deviceId,
  }) {
    if (!isValidPin(pin)) return null;
    final hashed = hashPin(pin);
    final idx = _users.indexWhere((u) {
      if (u.loginRole != role) return false;
      final idMatch = role == LoginRole.student
          ? u.indexNumber?.toUpperCase() == identifier.trim().toUpperCase()
          : u.phone == identifier.trim();
      return idMatch && u.pinHash == hashed;
    });
    if (idx == -1) return null;
    _users[idx] = _users[idx].copyWith(deviceId: deviceId);
    return _users[idx];
  }

  void updateUser(AppUser updated) {
    final idx = _users.indexWhere((u) => u.id == updated.id);
    if (idx != -1) _users[idx] = updated;
  }
}

final authRepositoryProvider = Provider<AuthRepository>((ref) => AuthRepository());
final currentUserProvider = StateProvider<AppUser?>((ref) => null);
