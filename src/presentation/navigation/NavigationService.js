import {createNavigationContainerRef} from "@react-navigation/native";

export const navigationRef = createNavigationContainerRef();

// Buka layar kalau navigasi sudah siap.
export function navigate(name, params) {
  if (navigationRef.isReady()) {
    navigationRef.navigate(name, params);
  }
}

// Ganti seluruh tumpukan layar.
export function reset(routeName, params) {
  if (navigationRef.isReady()) {
    navigationRef.reset({
      index: 0,
      routes: [{name: routeName, params: params}],
    });
  }
}
