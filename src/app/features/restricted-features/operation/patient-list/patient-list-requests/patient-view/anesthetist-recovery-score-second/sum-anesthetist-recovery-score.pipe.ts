import { Pipe, PipeTransform } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { AnesthetistRecoveryScoreSecondBasicFormModel } from "@shared/models/forms/anesthetist-recovery-score-second.form";

@Pipe({
	name: "sumAnesthetistRecoveryScore",
	standalone: true
})
export class SumAnesthetistRecoveryScorePipe implements PipeTransform {
	transform(
		value: FormGroup<AnesthetistRecoveryScoreSecondBasicFormModel>["value"]["vitals"],
		args?: any
	): number | string {
		const sum =
			Number(value?.bleeding?.value ?? 0) +
			Number(value?.nausea?.value ?? 0) +
			Number(value?.pain?.value ?? 0) +
			Number(value?.rn?.value ?? 0);

		return sum > 0 ? sum : "Auto-calculated";
	}
}
