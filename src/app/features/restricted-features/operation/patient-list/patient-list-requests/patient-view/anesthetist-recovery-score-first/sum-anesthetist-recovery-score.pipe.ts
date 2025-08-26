import { Pipe, PipeTransform } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { AnesthetistRecoveryScoreFirstBasicFormModel } from "@shared/models/forms/anesthetist-recovery-score-first.form";

@Pipe({
	name: "sumAnesthetistRecoveryScore",
	standalone: true
})
export class SumAnesthetistRecoveryScorePipe implements PipeTransform {
	transform(
		value: FormGroup<AnesthetistRecoveryScoreFirstBasicFormModel>["value"]["vitals"],
		args?: any
	): number | string {
		const sum =
			Number(value?.activity?.value ?? 0) +
			Number(value?.circulation?.value ?? 0) +
			Number(value?.consciousness?.value ?? 0) +
			Number(value?.respiration?.value ?? 0) +
			Number(value?.spO2?.value ?? 0);

		return sum > 0 ? sum : "Auto-calculated";
	}
}
