const prefix = "home-screen"
export const HOME_SCREEN_TEST_IDS = {
	HEADER: `${prefix}-header`,
	GREETING: `${prefix}-greeting`,
	AVATAR: `${prefix}-avatar`,
	TODAY_CARD_LOADING: `${prefix}-today-card-loading`,
	TODAY_CARD: ({ status }: { status: string }) => `${prefix}-today-card-${status}`,
	TODAY_CARD_OPTION: ({ id }: { id: string }) => `${prefix}-today-card-option-${id}`,
	TODAY_CARD_OPTION_LABEL: ({ id }: { id: string }) =>
		`${prefix}-today-card-option-label-${id}`,
	WEEK_DAYS: `${prefix}-week-days`,
	WEEK_DAY_NUMBER: `${prefix}-week-day-number`,
	CURRENT_WEEK_DAY: `${prefix}-current-week-day`,
	BLOG_CARD: ({ id }: { id: string }) => `${prefix}-blog-card-${id}`,
	BLOG_CARD_TITLE: `${prefix}-blog-card-title`,
	BLOG_CARD_SUMMARY: `${prefix}-blog-card-summary`,
}
