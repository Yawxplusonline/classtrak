import '../../../core/constants/app_constants.dart';

class CaComponent {
  final String id;
  final String name;
  final double obtained;
  final double possible;

  const CaComponent({
    required this.id,
    required this.name,
    required this.obtained,
    required this.possible,
  });

  CaComponent copyWith({String? name, double? obtained, double? possible}) {
    return CaComponent(
      id: id,
      name: name ?? this.name,
      obtained: obtained ?? this.obtained,
      possible: possible ?? this.possible,
    );
  }
}

class CaCalculator {
  static List<CaComponent> defaultComponents() => const [
        CaComponent(id: 'att', name: 'Attendance', obtained: 18, possible: 20),
        CaComponent(id: 'quiz', name: 'Quiz', obtained: 16, possible: 20),
        CaComponent(id: 'assign', name: 'Assignment', obtained: 17, possible: 20),
        CaComponent(id: 'midsem', name: 'Mid-Sem', obtained: 15, possible: 20),
        CaComponent(id: 'contrib', name: 'Contribution', obtained: 16, possible: 20),
      ];

  /// Final CA = (Obtained / Possible) * 40
  static double calculateFinalCa(List<CaComponent> components) {
    final totalPossible = components.fold<double>(0, (sum, c) => sum + c.possible);
    if (totalPossible <= 0) return 0;
    final totalObtained = components.fold<double>(0, (sum, c) => sum + c.obtained);
    final raw = (totalObtained / totalPossible) * AppConstants.maxCaScore;
    return double.parse(raw.clamp(0, AppConstants.maxCaScore).toStringAsFixed(2));
  }

  static double calculateAttendanceCa(int attended, int totalLectures, double maxMark) {
    if (totalLectures <= 0) return 0;
    return double.parse(((attended / totalLectures) * maxMark).toStringAsFixed(2));
  }
}
