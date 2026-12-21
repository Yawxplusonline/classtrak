import 'package:flutter/material.dart';
import '../../auth/domain/user_models.dart';
import 'admin_dashboard.dart';
import 'dean_dashboard.dart';
import 'hod_dashboard.dart';
import 'lecturer_dashboard.dart';
import 'student_dashboard.dart';

class DashboardRouter extends StatelessWidget {
  final AppUser user;
  const DashboardRouter({super.key, required this.user});

  @override
  Widget build(BuildContext context) {
    switch (user.loginRole) {
      case LoginRole.student:
        return StudentDashboard(user: user);
      case LoginRole.lecturer:
        return LecturerDashboard(user: user);
      case LoginRole.hod:
        return HodDashboard(user: user);
      case LoginRole.deanOfFaculty:
        return DeanDashboard(user: user);
      case LoginRole.departmentAdminSecretary:
        return AdminDashboard(user: user);
    }
  }
}
