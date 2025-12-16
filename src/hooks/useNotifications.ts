import { useState, useEffect, useRef } from "react";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";
import { supabase } from "../config/supabase";
import { useSupabase } from "../contexts/SupabaseContext";
import AsyncStorage from "@react-native-async-storage/async-storage";

const NOTIFICATIONS_KEY = "@notifications_history";

export const useNotifications = () => {
  const { user } = useSupabase();
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [notification, setNotification] =
    useState<Notifications.Notification | null>(null);
  const notificationListener = useRef<Notifications.Subscription | null>(null);
  const responseListener = useRef<Notifications.Subscription | null>(null);

  useEffect(() => {
    registerForPushNotificationsAsync().then((token) => {
      setExpoPushToken(token);
      if (token && user) {
        savePushToken(token);
      }
    });

    notificationListener.current =
      Notifications.addNotificationReceivedListener(async (notification) => {
        setNotification(notification);

        try {
          const stored = await AsyncStorage.getItem(NOTIFICATIONS_KEY);
          const notifications = stored ? JSON.parse(stored) : [];

          const newNotif = {
            id: Date.now().toString(),
            title: notification.request.content.title || "Notification",
            body: notification.request.content.body || "",
            data: notification.request.content.data,
            timestamp: Date.now(),
            read: false,
          };

          const updated = [newNotif, ...notifications];
          await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
        } catch (error) {
        }
      });

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((_response) => {});

    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, [user]);

  const registerForPushNotificationsAsync = async (): Promise<string | null> => {
    let token = null;

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("treatment-reminders", {
        name: "Rappels de traitement",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#007AFF",
      });
    }

    if (Device.isDevice) {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        return null;
      }

      token = (await Notifications.getExpoPushTokenAsync()).data;
    }

    return token;
  };

  const savePushToken = async (token: string) => {
    if (!user) return;

    const { error } = await supabase
      .from("user_profiles")
      .update({ push_token: token })
      .eq("id", user.id);

    if (error) {
    }
  };

  const scheduleNotification = async (
    title: string,
    body: string,
    seconds: number
  ): Promise<string> => {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
        data: { type: "treatment-reminder" },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
      },
    });

    return id;
  };

  const cancelNotification = async (notificationId: string) => {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  };

  const cancelAllNotifications = async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
  };

  const getAllScheduledNotifications = async () => {
    return await Notifications.getAllScheduledNotificationsAsync();
  };

  const sendImmediateNotification = async (title: string, body: string) => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: null,
    });
  };

  return {
    expoPushToken,
    notification,
    scheduleNotification,
    cancelNotification,
    cancelAllNotifications,
    getAllScheduledNotifications,
    sendImmediateNotification,
  };
};
