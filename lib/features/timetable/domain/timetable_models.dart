import '../../auth/domain/user_models.dart';

class TimetableEntry {
  final String id;
  final String courseCode;
  final String courseTitle;
  final String lecturerName;
  final String className;
  final String day;
  final String startTime;
  final String endTime;
  final String hall;
  final ApprovalStatus status;

  const TimetableEntry({
    required this.id,
    required this.courseCode,
    required this.courseTitle,
    required this.lecturerName,
    required this.className,
    required this.day,
    required this.startTime,
    required this.endTime,
    required this.hall,
    this.status = ApprovalStatus.hodApproved,
  });
}

class TimetablePermissionService {
  static bool canUploadTimetable(AppUser user) {
    if (user.loginRole == LoginRole.departmentAdminSecretary) return true;
    if (user.loginRole == LoginRole.student) {
      return user.profileRole?.isRep ?? false;
    }
    return false;
  }
}
