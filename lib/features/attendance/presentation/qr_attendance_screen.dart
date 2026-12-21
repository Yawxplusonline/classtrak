import 'dart:async';
import 'package:flutter/material.dart';
import 'package:qr_flutter/qr_flutter.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/classtrak_scaffold.dart';
import '../domain/attendance_service.dart';

class QrAttendanceScreen extends StatefulWidget {
  final bool isLecturer;
  final String userId;
  const QrAttendanceScreen({super.key, required this.isLecturer, required this.userId});

  @override
  State<QrAttendanceScreen> createState() => _QrAttendanceScreenState();
}

class _QrAttendanceScreenState extends State<QrAttendanceScreen> {
  Timer? _timer;
  late String _token;
  bool _insideHall = true;
  String _scanStatus = 'Ready to scan inside lecture hall (50-100m GPS).';

  @override
  void initState() {
    super.initState();
    _refreshToken();
    _timer = Timer.periodic(
      const Duration(seconds: AppConstants.qrRefreshSeconds),
      (_) => _refreshToken(),
    );
  }

  void _refreshToken() {
    if (!mounted) return;
    setState(() {
      _token = AttendanceService.generateSignedQrToken(
        classId: 'ITE_100_E',
        lecturerId: 'lec_1',
        hallId: 'LT_01',
        now: DateTime.now(),
      );
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ClassTrakScaffold(
      title: widget.isLecturer ? 'Start QR Attendance' : 'Scan Attendance QR',
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            SwitchListTile(
              title: const Text('GPS Inside Lecture Hall (50-100m)'),
              value: _insideHall,
              onChanged: (v) => setState(() => _insideHall = v),
            ),
            const SizedBox(height: 12),
            if (widget.isLecturer) ...[
              if (!_insideHall)
                const Card(
                  color: Color(0xFFFFF4E5),
                  child: Padding(
                    padding: EdgeInsets.all(16),
                    child: Text(
                      'GPS is OUTSIDE lecture hall (50-100m). QR Attendance cannot start.',
                      style: TextStyle(color: AppColors.danger, fontWeight: FontWeight.bold),
                    ),
                  ),
                )
              else ...[
                Center(child: QrImageView(data: _token, size: 220)),
                const SizedBox(height: 8),
                Text(
                  'Refreshes every 3 seconds • Screenshot Blocked\nToken: $_token',
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
                ),
              ],
            ] else ...[
              ElevatedButton.icon(
                icon: const Icon(Icons.qr_code_scanner),
                label: const Text('SIMULATE QR SCAN'),
                onPressed: () {
                  setState(() {
                    if (!_insideHall) {
                      _scanStatus = 'REJECTED: GPS Outside Hall. Flagged for Lecturer.';
                    } else if (AttendanceService.verifyQrToken(_token, DateTime.now())) {
                      _scanStatus = 'SUCCESS: Attendance recorded for ITE 100 E!';
                    } else {
                      _scanStatus = 'REJECTED: QR Token Expired.';
                    }
                  });
                },
              ),
              const SizedBox(height: 16),
              Text(_scanStatus,
                  style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold)),
            ],
          ],
        ),
      ),
    );
  }
}
