package com.personalcrm.specialdate;

public enum SpecialDateCode {
    NEW_YEAR("New Year's Day", SpecialDateCategory.HOLIDAY),
    CARNIVAL("Carnival", SpecialDateCategory.OBSERVANCE),
    GOOD_FRIDAY("Good Friday", SpecialDateCategory.HOLIDAY),
    EASTER("Easter", SpecialDateCategory.OBSERVANCE),
    MOTHERS_DAY("Mother's Day", SpecialDateCategory.RELATIONSHIP),
    VALENTINES_DAY("Valentine's Day", SpecialDateCategory.RELATIONSHIP),
    FRIENDSHIP_DAY("Friendship Day", SpecialDateCategory.RELATIONSHIP),
    FATHERS_DAY("Father's Day", SpecialDateCategory.RELATIONSHIP),
    CHRISTMAS("Christmas", SpecialDateCategory.HOLIDAY);

    private final String title;
    private final SpecialDateCategory category;

    SpecialDateCode(String title, SpecialDateCategory category) {
        this.title = title;
        this.category = category;
    }

    public String getTitle() {
        return title;
    }

    public SpecialDateCategory getCategory() {
        return category;
    }
}
