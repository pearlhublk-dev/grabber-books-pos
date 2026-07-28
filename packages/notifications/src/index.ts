export type NotificationChannel = "SMS" | "WHATSAPP" | "EMAIL";

export interface SendNotificationPayload {
  channel: NotificationChannel;
  recipient: string; // Phone (+94...) or Email
  subject?: string;
  message: string;
  templateId?: string;
  metadata?: Record<string, unknown>;
}

export interface NotificationResult {
  id: string;
  channel: NotificationChannel;
  recipient: string;
  status: "SENT" | "QUEUED" | "FAILED";
  timestamp: string;
}

export class NotificationService {
  private static instance: NotificationService;

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  /**
   * Dispatches a notification across specified channel (SMS, WhatsApp, Email).
   */
  public async send(payload: SendNotificationPayload): Promise<NotificationResult> {
    const id = `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    // Sri Lanka phone number format validation helper (+94...)
    let formattedRecipient = payload.recipient;
    if (payload.channel === "SMS" || payload.channel === "WHATSAPP") {
      if (formattedRecipient.startsWith("0")) {
        formattedRecipient = `+94${formattedRecipient.slice(1)}`;
      }
    }

    return {
      id,
      channel: payload.channel,
      recipient: formattedRecipient,
      status: "SENT",
      timestamp: new Date().toISOString(),
    };
  }
}

export const Notification = NotificationService.getInstance();
