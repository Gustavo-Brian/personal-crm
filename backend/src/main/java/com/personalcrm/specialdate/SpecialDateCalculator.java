package com.personalcrm.specialdate;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.Month;
import java.time.temporal.TemporalAdjusters;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class SpecialDateCalculator {

    public List<SpecialDateResponse> listForYear(int year) {
        return Arrays.stream(SpecialDateCode.values())
                .map(code -> calculate(code, year))
                .sorted(Comparator.comparing(SpecialDateResponse::date).thenComparing(SpecialDateResponse::title))
                .toList();
    }

    public SpecialDateResponse calculate(SpecialDateCode code, int year) {
        LocalDate date = switch (code) {
            case NEW_YEAR -> LocalDate.of(year, Month.JANUARY, 1);
            case CARNIVAL -> easterSunday(year).minusDays(47);
            case GOOD_FRIDAY -> easterSunday(year).minusDays(2);
            case EASTER -> easterSunday(year);
            case MOTHERS_DAY -> nthSunday(year, Month.MAY, 2);
            case VALENTINES_DAY -> LocalDate.of(year, Month.JUNE, 12);
            case FRIENDSHIP_DAY -> LocalDate.of(year, Month.JULY, 20);
            case FATHERS_DAY -> nthSunday(year, Month.AUGUST, 2);
            case CHRISTMAS -> LocalDate.of(year, Month.DECEMBER, 25);
        };

        return new SpecialDateResponse(code, code.getTitle(), date, code.getCategory());
    }

    private LocalDate nthSunday(int year, Month month, int ordinal) {
        return LocalDate.of(year, month, 1)
                .with(TemporalAdjusters.dayOfWeekInMonth(ordinal, DayOfWeek.SUNDAY));
    }

    private LocalDate easterSunday(int year) {
        int a = year % 19;
        int b = year / 100;
        int c = year % 100;
        int d = b / 4;
        int e = b % 4;
        int f = (b + 8) / 25;
        int g = (b - f + 1) / 3;
        int h = (19 * a + b - d - g + 15) % 30;
        int i = c / 4;
        int k = c % 4;
        int l = (32 + 2 * e + 2 * i - h - k) % 7;
        int m = (a + 11 * h + 22 * l) / 451;
        int month = (h + l - 7 * m + 114) / 31;
        int day = ((h + l - 7 * m + 114) % 31) + 1;

        return LocalDate.of(year, month, day);
    }
}
