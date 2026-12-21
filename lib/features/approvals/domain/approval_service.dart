import '../../auth/domain/user_models.dart';

class RoleApprovalRequest {
  final String id;
  final String studentId;
  final String studentName;
  final String indexNumber;
  final StudentProfileRole requestedRole;
  final ApprovalStatus status;

  const RoleApprovalRequest({
    required this.id,
    required this.studentId,
    required this.studentName,
    required this.indexNumber,
    required this.requestedRole,
    this.status = ApprovalStatus.pending,
  });

  RoleApprovalRequest copyWith({ApprovalStatus? status}) {
    return RoleApprovalRequest(
      id: id,
      studentId: studentId,
      studentName: studentName,
      indexNumber: indexNumber,
      requestedRole: requestedRole,
      status: status ?? this.status,
    );
  }
}

class ApprovalService {
  /// Lecturer confirms ONLY Course Rep and Assistant Course Rep.
  /// Lecturer does NOT confirm EC or any other Class Executive.
  static bool canLecturerApprove(StudentProfileRole role) {
    return role.isRep;
  }

  /// HOD gives final approval for Course Rep / Assistant Course Rep after Lecturer.
  static bool canHodApprove(StudentProfileRole role, ApprovalStatus current) {
    return role.isRep && current == ApprovalStatus.lecturerApproved;
  }

  /// Course Rep ONLY approves Class Executives (EC, Gnatoc, Treasurer, etc.).
  static bool canCourseRepApprove(StudentProfileRole role) {
    return role.isExecutive;
  }

  static RoleApprovalRequest approveByLecturer(RoleApprovalRequest req) {
    if (!canLecturerApprove(req.requestedRole)) {
      throw StateError(
        'Lecturer can only confirm Course Rep or Assistant Course Rep. '
        '${req.requestedRole.label} must be approved by Course Rep.',
      );
    }
    return req.copyWith(status: ApprovalStatus.lecturerApproved);
  }

  static RoleApprovalRequest approveByHod(RoleApprovalRequest req) {
    if (!canHodApprove(req.requestedRole, req.status)) {
      throw StateError('HOD can only final-approve Course Rep after Lecturer.');
    }
    return req.copyWith(status: ApprovalStatus.hodApproved);
  }

  static RoleApprovalRequest approveByCourseRep(RoleApprovalRequest req) {
    if (!canCourseRepApprove(req.requestedRole)) {
      throw StateError('Course Rep only approves Class Executives.');
    }
    return req.copyWith(status: ApprovalStatus.courseRepApproved);
  }
}
