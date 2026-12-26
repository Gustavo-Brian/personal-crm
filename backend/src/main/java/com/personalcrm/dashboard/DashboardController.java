package com.personalcrm.dashboard;

import java.security.Principal;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/dashboard/important-dates")
    public List<DashboardUpcomingEventResponse> getImportantDates(Principal principal) {
        return dashboardService.getImportantDates(principal.getName());
    }

    @GetMapping("/dashboard/summary")
    public DashboardSummaryResponse getSummary(
            Principal principal,
            @RequestParam(required = false) Integer limit
    ) {
        return dashboardService.getSummary(principal.getName(), limit);
    }
}
