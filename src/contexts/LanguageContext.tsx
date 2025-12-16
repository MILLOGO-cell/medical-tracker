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
import en from "../locales/en.json";
import fr from "../locales/fr.json";

type LanguageCode = "en" | "fr";

type Translations = Record<string, any>;

interface LanguageContextType {
  language: LanguageCode;
  t: (key: string) => string;
  changeLanguage: (lang: LanguageCode) => Promise<void>;
  isLoading: boolean;
}

const translations: Record<LanguageCode, Translations> = { en, fr };

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_KEY = "@app_language";

const isLanguageCode = (value: string | null): value is LanguageCode =>
  value === "en" || value === "fr";

const getNestedValue = (obj: any, path: string): any => {
  return path.split(".").reduce((acc, k) => (acc == null ? undefined : acc[k]), obj);
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    const loadLanguage = async () => {
      try {
        const saved = await AsyncStorage.getItem(LANGUAGE_KEY);
        if (isMounted && isLanguageCode(saved)) {
          setLanguage(saved);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadLanguage();

    return () => {
      isMounted = false;
    };
  }, []);

  const changeLanguage = useCallback(async (lang: LanguageCode) => {
    setLanguage(lang);
    await AsyncStorage.setItem(LANGUAGE_KEY, lang);
  }, []);

  const t = useCallback(
    (key: string): string => {
      const value = getNestedValue(translations[language], key);
      if (typeof value === "string") return value;
      return key;
    },
    [language]
  );

  const ctxValue = useMemo<LanguageContextType>(
    () => ({
      language,
      t,
      changeLanguage,
      isLoading,
    }),
    [language, t, changeLanguage, isLoading]
  );

  return <LanguageContext.Provider value={ctxValue}>{children}</LanguageContext.Provider>;
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
};
