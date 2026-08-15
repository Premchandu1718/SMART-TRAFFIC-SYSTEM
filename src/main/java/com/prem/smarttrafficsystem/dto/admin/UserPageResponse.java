package com.prem.smarttrafficsystem.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@AllArgsConstructor
public class UserPageResponse {
    private List<UserAdminResponse> data;
    private long total;
    private int page;
    private int pages;
}
