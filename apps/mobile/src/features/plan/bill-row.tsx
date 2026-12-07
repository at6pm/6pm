import { Text, View } from 'react-native';

import { CategoryTile } from '../../ui/category-tile';
import { isSymbolName, Symbol } from '../../ui/icons/symbol';
import { PressScale } from '../../ui/primitives/press-scale';
import { useTheme } from '../../ui/theme/theme';
import { body } from '../../ui/type/fonts';
import type { BillView } from './plan-view';
import type { SplitColours } from './split-colours';

export function BillRowView({
  view,
  first,
  editLabel,
  onEdit,
}: {
  readonly view: BillView;
  readonly first: boolean;
  readonly sub: string;
  readonly label: string;
  readonly editLabel: string;
  readonly colours: SplitColours;
  readonly onToggle: () => void;
  readonly onEdit: () => void;
}) {
  const { palette } = useTheme();
  const { bill } = view;

  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={editLabel}
      highlight
      onPress={onEdit}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginHorizontal: 14,
        paddingVertical: 12,
        borderTopWidth: first ? 0 : 0.5,
        borderColor: palette.hair,
      }}
    >
      <CategoryTile
        icon={isSymbolName(bill.icon) ? bill.icon : 'receipt_long'}
        hue={bill.hue}
        size={38}
      />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ ...body(15, 600), color: palette.ink }}>
          {bill.name}
        </Text>
      </View>
      <Symbol name="chevron_right" size={20} color={palette.inkSoft} />
    </PressScale>
  );
}
