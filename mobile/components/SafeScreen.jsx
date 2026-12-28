import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MAX_WIDTH } from "../constants/layout";
import { COLORS } from "../constants/colors";

const SafeScreen = ({ children }) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={{ paddingTop: insets.top, flex: 1, backgroundColor: COLORS.background }}>
      <View style={{ flex: 1, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" }}>{children}</View>
    </View>
  );
};
export default SafeScreen;
