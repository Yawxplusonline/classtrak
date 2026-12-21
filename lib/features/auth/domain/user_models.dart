/// ONLY 5 LOGIN ROLES EXIST IN CLASSTRAK.
/// EC, Course Rep, Wocom, Treasurer, PRO, etc. are PROFILE ROLES inside Student login.
enum LoginRole {
  student('Student'),
  lecturer('Lecturer'),
  deanOfFaculty('Dean of Faculty'),
  hod('HOD'),
  departmentAdminSecretary('Department Admin / Secretary');

  final String label;
  const LoginRole(this.label);
}

enum StudentProfileRole {
  ordinaryStudent('Ordinary Student'),
  courseRep('Course Rep'),
  assistantCourseRep('Assistant Course Rep'),
  ec('EC'),
  gnatocRep('Gnatoc Rep'),
  treasurer('Treasurer'),
  organizer('Organizer'),
  pro('PRO'),
  wocom('Wocom'),
  sportsGamesRep('Sports / Games Rep');

  final String label;
  const StudentProfileRole(this.label);

  bool get isRep =>
      this == StudentProfileRole.courseRep ||
      this == StudentProfileRole.assistantCourseRep;

  bool get isExecutive =>
      this == StudentProfileRole.ec ||
      this == StudentProfileRole.gnatocRep ||
      this == StudentProfileRole.treasurer ||
      this == StudentProfileRole.organizer ||
      this == StudentProfileRole.pro ||
      this == StudentProfileRole.wocom ||
      this == StudentProfileRole.sportsGamesRep;
}

enum ApprovalStatus {
  pending('Pending'),
  lecturerApproved('Lecturer Approved (Awaiting HOD)'),
  hodApproved('Approved'),
  courseRepApproved('Approved by Course Rep'),
  rejected('Rejected');

  final String label;
  const ApprovalStatus(this.label);
}

class AppUser {
  final String id;
  final String name;
  final LoginRole loginRole;
  final StudentProfileRole? profileRole;
  final String? indexNumber;
  final String? phone;
  final String pinHash;
  final String deviceId;
  final String? programme;
  final String? level;
  final String? classSection;
  final String? faculty;
  final String? department;
  final String gender;
  final ApprovalStatus approvalStatus;

  const AppUser({
    required this.id,
    required this.name,
    required this.loginRole,
    this.profileRole,
    this.indexNumber,
    this.phone,
    required this.pinHash,
    required this.deviceId,
    this.programme,
    this.level,
    this.classSection,
    this.faculty,
    this.department,
    this.gender = 'M',
    this.approvalStatus = ApprovalStatus.hodApproved,
  });

  String get badgeText {
    if (loginRole != LoginRole.student) return loginRole.label;
    final role = profileRole?.label ?? 'Ordinary Student';
    final cls = classSection ?? 'A';
    return '$role - $cls Class';
  }

  AppUser copyWith({
    String? name,
    StudentProfileRole? profileRole,
    String? deviceId,
    String? programme,
    String? level,
    String? classSection,
    String? faculty,
    String? department,
    ApprovalStatus? approvalStatus,
  }) {
    return AppUser(
      id: id,
      name: name ?? this.name,
      loginRole: loginRole,
      profileRole: profileRole ?? this.profileRole,
      indexNumber: indexNumber,
      phone: phone,
      pinHash: pinHash,
      deviceId: deviceId ?? this.deviceId,
      programme: programme ?? this.programme,
      level: level ?? this.level,
      classSection: classSection ?? this.classSection,
      faculty: faculty ?? this.faculty,
      department: department ?? this.department,
      gender: gender,
      approvalStatus: approvalStatus ?? this.approvalStatus,
    );
  }
}
