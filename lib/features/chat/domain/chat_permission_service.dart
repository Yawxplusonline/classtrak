import '../../../core/constants/app_constants.dart';
import '../../auth/domain/user_models.dart';

class ChatPermissionResult {
  final bool allowed;
  final String? blockReason;

  const ChatPermissionResult.allow()
      : allowed = true,
        blockReason = null;

  const ChatPermissionResult.deny(this.blockReason) : allowed = false;
}

class ChatPermissionService {
  /// Enforces the exact 1-to-1 Chat Permission Matrix based on Profile Role.
  /// - EC -> Lecturer/HOD/Dean: BLOCKED with exact message.
  /// - Course Rep / Assistant Course Rep -> Lecturer/HOD/Admin: ALLOWED.
  /// - EC can REPLY if Lecturer started first, but cannot START.
  static ChatPermissionResult canStartChat(AppUser sender, AppUser recipient) {
    if (sender.id == recipient.id) {
      return const ChatPermissionResult.deny('Cannot chat with yourself.');
    }

    // Lecturer -> ANY Student/Executive/Lecturer: YES
    if (sender.loginRole == LoginRole.lecturer) {
      if (recipient.loginRole == LoginRole.student ||
          recipient.loginRole == LoginRole.lecturer ||
          recipient.loginRole == LoginRole.hod ||
          recipient.loginRole == LoginRole.departmentAdminSecretary) {
        return const ChatPermissionResult.allow();
      }
      return const ChatPermissionResult.deny('Lecturers cannot message Dean directly.');
    }

    // HOD -> Dean / Admin / Lecturer / Course Rep: YES
    if (sender.loginRole == LoginRole.hod) {
      if (recipient.loginRole == LoginRole.deanOfFaculty ||
          recipient.loginRole == LoginRole.departmentAdminSecretary ||
          recipient.loginRole == LoginRole.lecturer ||
          (recipient.loginRole == LoginRole.student && (recipient.profileRole?.isRep ?? false))) {
        return const ChatPermissionResult.allow();
      }
      return const ChatPermissionResult.deny('HOD can only message Dean, Admin, Lecturers, or Course Reps.');
    }

    // Dean -> HOD / Admin: YES
    if (sender.loginRole == LoginRole.deanOfFaculty) {
      if (recipient.loginRole == LoginRole.hod ||
          recipient.loginRole == LoginRole.departmentAdminSecretary) {
        return const ChatPermissionResult.allow();
      }
      return const ChatPermissionResult.deny('Dean can only message HODs and Department Admin.');
    }

    // Department Admin / Secretary -> HOD / Lecturer / Course Rep: YES
    if (sender.loginRole == LoginRole.departmentAdminSecretary) {
      if (recipient.loginRole == LoginRole.hod ||
          recipient.loginRole == LoginRole.lecturer ||
          (recipient.loginRole == LoginRole.student && (recipient.profileRole?.isRep ?? false))) {
        return const ChatPermissionResult.allow();
      }
      return const ChatPermissionResult.deny('Admin can only message HOD, Lecturers, or Course Reps.');
    }

    // Student -> ...
    if (sender.loginRole == LoginRole.student) {
      final senderRole = sender.profileRole ?? StudentProfileRole.ordinaryStudent;

      // Student -> Student (Same Dept or Same Class)
      if (recipient.loginRole == LoginRole.student) {
        if (sender.department == recipient.department) {
          return const ChatPermissionResult.allow();
        }
        return const ChatPermissionResult.deny('Students can only message students in the same department.');
      }

      // Course Rep / Assistant Course Rep -> Lecturer / HOD / Admin: YES
      if (senderRole.isRep) {
        if (recipient.loginRole == LoginRole.lecturer ||
            recipient.loginRole == LoginRole.hod ||
            recipient.loginRole == LoginRole.departmentAdminSecretary) {
          return const ChatPermissionResult.allow();
        }
        return const ChatPermissionResult.deny('Course Reps cannot message Dean directly.');
      }

      // EC & other Class Executives -> Lecturer / HOD / Dean: NO (BLOCKED)
      if (senderRole.isExecutive) {
        if (recipient.loginRole == LoginRole.lecturer ||
            recipient.loginRole == LoginRole.hod ||
            recipient.loginRole == LoginRole.deanOfFaculty) {
          return const ChatPermissionResult.deny(AppConstants.ecBlockedMessage);
        }
        return const ChatPermissionResult.deny('Please send via your Course Rep.');
      }

      // Ordinary Student -> Lecturer: NO unless Lecturer starts first
      return const ChatPermissionResult.deny(
        'Ordinary students cannot start a chat with a Lecturer unless the Lecturer messages first.',
      );
    }

    return const ChatPermissionResult.deny('Chat not permitted.');
  }

  /// Reply is allowed if the other party already initiated the thread.
  static bool canReply({required bool threadAlreadyStartedByOther}) {
    return threadAlreadyStartedByOther;
  }
}
