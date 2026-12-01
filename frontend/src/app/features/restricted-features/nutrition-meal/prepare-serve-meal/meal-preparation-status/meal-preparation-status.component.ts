import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { MEAL_STATUS_CHIP_COLOR } from "@shared/constants/nutrition-meal-status";
import { NutritionMealStatusEnum } from "@shared/enums/nutrition-meal.enum";
import { ChipComponent } from "@ui/chips/chip/chip.component";

@Component({
	selector: "app-meal-preparation-status",
	standalone: true,
	imports: [CommonModule, ChipComponent],
	templateUrl: "./meal-preparation-status.component.html",
	styleUrls: ["./meal-preparation-status.component.scss"]
})
export class MealPreparationStatusComponent {
	@Input() status: string;
	@Input() cancel_request_note: string;

	public orStatusChipColor = MEAL_STATUS_CHIP_COLOR;
	public statusEnum = NutritionMealStatusEnum;

	public get getStatusLowerCase(): string | null {
		return this.status ? this.status.toLocaleLowerCase() : null;
	}
}
