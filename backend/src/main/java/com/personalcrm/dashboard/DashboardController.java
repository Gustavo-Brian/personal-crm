package com.personalcrm.dashboard;

import java.security.Principal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/dashboard/summary")
    public DashboardSummaryResponse getSummary(
            Principal principal,
            @RequestParam(required = false) Integer limit
    ) {
        return dashboardService.getSummary(principal.getName(), limit);
    }
}
