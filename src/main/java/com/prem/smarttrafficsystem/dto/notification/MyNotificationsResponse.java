package com.prem.smarttrafficsystem.dto.notification;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@AllArgsConstructor
public class MyNotificationsResponse {
    private List<NotificationResponse> data;
    private long unreadCount;
}
