import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
  ReactNode,
  useMemo,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

type FontSize = "small" | "normal" | "large";

interface PreferencesContextType {
  fontSize: FontSize;
  animations: boolean;
  notifications: boolean;
  changeFontSize: (size: FontSize) => Promise<void>;
  toggleAnimations: () => Promise<void>;
  toggleNotifications: () => Promise<void>;
  isLoading: boolean;
}

interface PreferencesState {
  fontSize: FontSize;
  animations: boolean;
  notifications: boolean;
}

const PreferencesContext = createContext<PreferencesContextType | undefined>(undefined);

const PREFERENCES_KEY = "@app_preferences";

const defaultState: PreferencesState = {
  fontSize: "normal",
  animations: true,
  notifications: true,
};

const isFontSize = (v: any): v is FontSize => v === "small" || v === "normal" || v === "large";

const sanitizePrefs = (raw: any): PreferencesState => {
  const fontSize: FontSize = isFontSize(raw?.fontSize) ? raw.fontSize : defaultState.fontSize;
  const animations: boolean = typeof raw?.animations === "boolean" ? raw.animations : defaultState.animations;
  const notifications: boolean =
    typeof raw?.notifications === "boolean" ? raw.notifications : defaultState.notifications;

  return { fontSize, animations, notifications };
};

export const PreferencesProvider = ({ children }: { children: ReactNode }) => {
  const [prefs, setPrefs] = useState<PreferencesState>(defaultState);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    const loadPreferences = async () => {
      try {
        const saved = await AsyncStorage.getItem(PREFERENCES_KEY);
        if (!isMounted) return;

        if (saved) {
          const parsed = JSON.parse(saved);
          setPrefs(sanitizePrefs(parsed));
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadPreferences();

    return () => {
      isMounted = false;
    };
  }, []);

  const persist = useCallback(async (next: PreferencesState) => {
    await AsyncStorage.setItem(PREFERENCES_KEY, JSON.stringify(next));
  }, []);

  const changeFontSize = useCallback(
    async (size: FontSize) => {
      setPrefs((prev) => {
        const next = { ...prev, fontSize: size };
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const toggleAnimations = useCallback(async () => {
    setPrefs((prev) => {
      const next = { ...prev, animations: !prev.animations };
      persist(next);
      return next;
    });
  }, [persist]);

  const toggleNotifications = useCallback(async () => {
    setPrefs((prev) => {
      const next = { ...prev, notifications: !prev.notifications };
      persist(next);
      return next;
    });
  }, [persist]);

  const ctxValue = useMemo<PreferencesContextType>(
    () => ({
      fontSize: prefs.fontSize,
      animations: prefs.animations,
      notifications: prefs.notifications,
      changeFontSize,
      toggleAnimations,
      toggleNotifications,
      isLoading,
    }),
    [prefs, changeFontSize, toggleAnimations, toggleNotifications, isLoading]
  );

  return <PreferencesContext.Provider value={ctxValue}>{children}</PreferencesContext.Provider>;
};

export const usePreferences = (): PreferencesContextType => {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error("usePreferences must be used within PreferencesProvider");
  }
  return context;
};
