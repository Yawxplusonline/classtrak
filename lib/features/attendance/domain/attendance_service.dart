import 'dart:convert';
import 'dart:math';
import 'package:crypto/crypto.dart';
import '../../../core/constants/app_constants.dart';

enum FlagReason {
  doubleScan('Double Scan'),
  outsideHall('Outside Hall'),
  screenshot('Screenshot Attempt'),
  gpsSpoof('GPS Spoof / Mock Location');

  final String label;
  const FlagReason(this.label);
}

class FlaggedAttendance {
  final String id;
  final String studentName;
  final String indexNumber;
  final String phone;
  final String className;
  final String programme;
  final FlagReason reason;
  final String gpsAndArea;
  final DateTime timestamp;
  final String status; // Pending, Accepted, Rejected, Blocked

  const FlaggedAttendance({
    required this.id,
    required this.studentName,
    required this.indexNumber,
    required this.phone,
    required this.className,
    required this.programme,
    required this.reason,
    required this.gpsAndArea,
    required this.timestamp,
    this.status = 'Pending',
  });
}

class AttendanceService {
  static String generateSignedQrToken({
    required String classId,
    required String lecturerId,
    required String hallId,
    required DateTime now,
  }) {
    final epoch3s = now.millisecondsSinceEpoch ~/ (AppConstants.qrRefreshSeconds * 1000);
    final payload = '$classId|$epoch3s|$lecturerId|$hallId';
    final sig = sha256.convert(utf8.encode('classtrak_qr_$payload')).toString().substring(0, 10);
    return '$payload|$sig';
  }

  static bool verifyQrToken(String token, DateTime now) {
    final parts = token.split('|');
    if (parts.length != 5) return false;
    final epoch3s = int.tryParse(parts[1]);
    if (epoch3s == null) return false;
    final currentEpoch = now.millisecondsSinceEpoch ~/ (AppConstants.qrRefreshSeconds * 1000);
    if ((currentEpoch - epoch3s).abs() > 1) return false; // Expired after 3s window
    final expectedSig = sha256
        .convert(utf8.encode('classtrak_qr_${parts[0]}|${parts[1]}|${parts[2]}|${parts[3]}'))
        .toString()
        .substring(0, 10);
    return parts[4] == expectedSig;
  }

  /// Haversine distance in meters between student/lecturer and lecture hall.
  static double distanceMeters(double lat1, double lon1, double lat2, double lon2) {
    const r = 6371000.0;
    final dLat = (lat2 - lat1) * pi / 180;
    final dLon = (lon2 - lon1) * pi / 180;
    final a = sin(dLat / 2) * sin(dLat / 2) +
        cos(lat1 * pi / 180) * cos(lat2 * pi / 180) * sin(dLon / 2) * sin(dLon / 2);
    return r * 2 * atan2(sqrt(a), sqrt(1 - a));
  }

  static bool isInsideHall(double userLat, double userLon, double hallLat, double hallLon) {
    return distanceMeters(userLat, userLon, hallLat, hallLon) <= AppConstants.hallRadiusMeters;
  }
}
