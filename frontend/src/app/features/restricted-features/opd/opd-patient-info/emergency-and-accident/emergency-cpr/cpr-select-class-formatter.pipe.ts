import { Pipe, PipeTransform } from '@angular/core';
import { CprScoreEnum } from '@shared/enums/cpr-score.enum';

@Pipe({
  name: 'cprSelectClassFormatter',
  standalone: true
})
export class CprSelectClassFormatterPipe implements PipeTransform {

  transform(value: string | null, type: "emergency_cpr_outcome" | "emergency_cpr_score"): string {
		if(type === "emergency_cpr_outcome") return "bg-accent-100";

		let classes = "bg-accent-100";

		switch (value) {
			case CprScoreEnum.GOOD:
				classes = "bg-cyan-100 text-cyan-default";
				break;

			case CprScoreEnum.MODERATE:
				classes = "bg-primary-100 text-primary-default";
				break;

			case CprScoreEnum.SEVERE:
				classes = "bg-yellow-100 text-yellow-default";
				break;

				case CprScoreEnum.COMATOSE:
				classes = "bg-warn-100 text-warn-default";
				break;

			case CprScoreEnum.BRAIN_DEAD:
				classes = "bg-accent-100";
				break;

			default:
				break;
		}

		return classes;
  }

}
