import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/classtrak_scaffold.dart';
import '../domain/ca_calculator.dart';

class CaSheetScreen extends StatefulWidget {
  final bool canEdit;
  const CaSheetScreen({super.key, required this.canEdit});

  @override
  State<CaSheetScreen> createState() => _CaSheetScreenState();
}

class _CaSheetScreenState extends State<CaSheetScreen> {
  late List<CaComponent> _components;

  @override
  void initState() {
    super.initState();
    _components = CaCalculator.defaultComponents();
  }

  void _addComponent() {
    setState(() {
      _components.add(
        CaComponent(
          id: 'comp_${_components.length + 1}',
          name: 'Group Project',
          obtained: 18,
          possible: 20,
        ),
      );
    });
  }

  @override
  Widget build(BuildContext context) {
    final finalCa = CaCalculator.calculateFinalCa(_components);
    return ClassTrakScaffold(
      title: 'CA Calculator (Out of 40)',
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            Card(
              color: AppColors.darkBlue,
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('Final Live CA',
                        style: TextStyle(color: AppColors.white, fontSize: 18)),
                    Text('$finalCa / 40',
                        style: const TextStyle(
                            color: AppColors.yellow,
                            fontSize: 24,
                            fontWeight: FontWeight.bold)),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),
            Expanded(
              child: ListView.builder(
                itemCount: _components.length,
                itemBuilder: (_, i) {
                  final c = _components[i];
                  return Card(
                    child: ListTile(
                      title: Text(c.name),
                      subtitle: Text('Score: ${c.obtained} / ${c.possible}'),
                      trailing: widget.canEdit
                          ? IconButton(
                              icon: const Icon(Icons.delete, color: AppColors.danger),
                              onPressed: () => setState(() => _components.removeAt(i)),
                            )
                          : null,
                    ),
                  );
                },
              ),
            ),
            if (widget.canEdit)
              ElevatedButton.icon(
                icon: const Icon(Icons.add),
                label: const Text('ADD COMPONENT (GROUP PROJECT / LAB)'),
                onPressed: _addComponent,
              ),
          ],
        ),
      ),
    );
  }
}
