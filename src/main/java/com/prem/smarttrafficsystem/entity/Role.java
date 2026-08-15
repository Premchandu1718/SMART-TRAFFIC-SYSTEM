package com.prem.smarttrafficsystem.entity;

import com.fasterxml.jackson.annotation.JsonValue;

public enum Role {
    CITIZEN,
    POLICE,
    TRANSPORT_AGENCY,
    EMERGENCY_SERVICES,
    ADMIN;

    // Tells Jackson to serialize this enum as its lowercase name whenever it appears
    // directly as a field type in a response (e.g. UserSummary.role). This matches
    // the original Mongoose schema, which stored roles as lowercase strings — the
    // frontend's routing/role-comparison logic (e.g. LoginPage.js) expects exactly
    // that lowercase form and silently fails to match against our default uppercase
    // enum name otherwise.
    @JsonValue
    public String toJson() {
        return name().toLowerCase();
    }
}
