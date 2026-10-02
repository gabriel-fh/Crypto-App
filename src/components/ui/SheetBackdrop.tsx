import { BottomSheetBackdrop, type BottomSheetBackdropProps } from "@gorhom/bottom-sheet";

// Escurece a tela a partir do primeiro snap e só some quando o sheet fecha de vez.
const SheetBackdrop = (props: BottomSheetBackdropProps) => (
  <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.4} />
);

export default SheetBackdrop;
