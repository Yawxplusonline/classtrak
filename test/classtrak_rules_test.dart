import 'package:flutter_test/flutter_test.dart';
import 'package:classtrak/core/constants/app_constants.dart';
import 'package:classtrak/features/approvals/domain/approval_service.dart';
import 'package:classtrak/features/attendance/domain/attendance_service.dart';
import 'package:classtrak/features/auth/data/auth_repository.dart';
import 'package:classtrak/features/auth/domain/user_models.dart';
import 'package:classtrak/features/ca/domain/ca_calculator.dart';
import 'package:classtrak/features/chat/domain/chat_permission_service.dart';

void main() {
  late AuthRepository authRepo;

  setUp(() {
    authRepo = AuthRepository();
  });

  test('Strictly 5 login roles exist', () {
    expect(LoginRole.values.length, 5);
  });

  test('EC cannot chat Lecturer, but Course Rep can', () {
    final ec = authRepo.login(
      role: LoginRole.student,
      identifier: 'UCC/2024/003',
      pin: 'E123',
      deviceId: 'D1',
    )!;
    final courseRep = authRepo.login(
      role: LoginRole.student,
      identifier: 'UCC/2024/002',
      pin: 'C123',
      deviceId: 'D2',
    )!;
    final lecturer = authRepo.login(
      role: LoginRole.lecturer,
      identifier: '0550000004',
      pin: 'L123',
      deviceId: 'D3',
    )!;

    final ecToLec = ChatPermissionService.canStartChat(ec, lecturer);
    expect(ecToLec.allowed, isFalse);
    expect(ecToLec.blockReason, AppConstants.ecBlockedMessage);

    final repToLec = ChatPermissionService.canStartChat(courseRep, lecturer);
    expect(repToLec.allowed, isTrue);
  });

  test('EC request goes to Course Rep only; Lecturer confirms Course Rep only', () {
    const ecReq = RoleApprovalRequest(
      id: 'req_1',
      studentId: 'stu_3',
      studentName: 'Kofi Boateng',
      indexNumber: 'UCC/2024/003',
      requestedRole: StudentProfileRole.ec,
    );

    expect(() => ApprovalService.approveByLecturer(ecReq), throwsStateError);
    final approvedEc = ApprovalService.approveByCourseRep(ecReq);
    expect(approvedEc.status, ApprovalStatus.courseRepApproved);

    const repReq = RoleApprovalRequest(
      id: 'req_2',
      studentId: 'stu_2',
      studentName: 'Ama Serwaa',
      indexNumber: 'UCC/2024/002',
      requestedRole: StudentProfileRole.courseRep,
    );
    final lecApproved = ApprovalService.approveByLecturer(repReq);
    expect(lecApproved.status, ApprovalStatus.lecturerApproved);
    final hodApproved = ApprovalService.approveByHod(lecApproved);
    expect(hodApproved.status, ApprovalStatus.hodApproved);
  });

  test('CA Calculator computes (Obtained/Possible) * 40', () {
    final components = CaCalculator.defaultComponents(); // 82 / 100
    expect(CaCalculator.calculateFinalCa(components), 32.8);
  });

  test('QR signed token verifies within 3s window', () {
    final now = DateTime.now();
    final token = AttendanceService.generateSignedQrToken(
      classId: 'ITE_100_E',
      lecturerId: 'lec_1',
      hallId: 'LT_01',
      now: now,
    );
    expect(AttendanceService.verifyQrToken(token, now), isTrue);
    expect(
      AttendanceService.verifyQrToken(token, now.add(const Duration(seconds: 10))),
      isFalse,
    );
  });
}
