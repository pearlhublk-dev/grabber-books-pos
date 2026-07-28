import { describe, it, expect } from "vitest";
import { Notification } from "../index";

describe("@business-os/notifications NotificationService", () => {
  it("should dispatch SMS with Sri Lanka phone number (+94) formatting", async () => {
    const result = await Notification.send({
      channel: "SMS",
      recipient: "0771234567",
      message: "Your POS order receipt #R100 is ready.",
    });

    expect(result.channel).toBe("SMS");
    expect(result.recipient).toBe("+94771234567");
    expect(result.status).toBe("SENT");
  });

  it("should dispatch Email notifications", async () => {
    const result = await Notification.send({
      channel: "EMAIL",
      recipient: "owner@lankaagri.lk",
      subject: "Jarvis SWOT Audit Complete",
      message: "Your SWOT audit for Lanka Agri Export Ltd is ready.",
    });

    expect(result.channel).toBe("EMAIL");
    expect(result.recipient).toBe("owner@lankaagri.lk");
    expect(result.status).toBe("SENT");
  });
});
