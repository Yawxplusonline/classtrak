import '../../../core/constants/app_constants.dart';

enum QuestionType { objective, trueFalse, shortAnswer, fillBlank }

class QuizQuestion {
  final String id;
  final QuestionType type;
  final String prompt;
  final List<String> options;
  final String answerKey;
  final double marks;

  const QuizQuestion({
    required this.id,
    required this.type,
    required this.prompt,
    this.options = const [],
    required this.answerKey,
    required this.marks,
  });
}

class QuizService {
  static double autoMarkObjective(
    List<QuizQuestion> questions,
    Map<String, String> studentAnswers,
  ) {
    double score = 0;
    for (final q in questions) {
      if (q.type == QuestionType.objective || q.type == QuestionType.trueFalse) {
        final ans = studentAnswers[q.id]?.trim().toLowerCase();
        if (ans != null && ans == q.answerKey.trim().toLowerCase()) {
          score += q.marks;
        }
      }
    }
    return score;
  }

  /// Late penalty: -2 marks per day late.
  static double applyLatePenalty(double rawScore, DateTime deadline, DateTime submittedAt) {
    if (!submittedAt.isAfter(deadline)) return rawScore;
    final daysLate = submittedAt.difference(deadline).inDays + 1;
    final penalized = rawScore - (daysLate * AppConstants.latePenaltyPerDay);
    return penalized < 0 ? 0 : penalized;
  }
}
