import { NutritionMealStatusEnum } from "@shared/enums/nutrition-meal.enum";
import { Status } from "@ui/shared-resources/computed-types/status.type";

export const MEAL_STATUS_CHIP_COLOR: { [key: string]: Status } = {
	[NutritionMealStatusEnum.pending]: "yellow",
	[NutritionMealStatusEnum.confirmed]: "primary",
	[NutritionMealStatusEnum.cancelled]: "error"
};
