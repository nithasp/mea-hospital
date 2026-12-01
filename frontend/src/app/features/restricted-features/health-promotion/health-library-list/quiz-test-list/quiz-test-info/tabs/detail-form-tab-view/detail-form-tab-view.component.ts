import { IStatus } from "src/app/features/restricted-features/health-promotion/core/interfaces/http/IStatus";
import { QuizTestDetailForm } from "src/app/features/restricted-features/health-promotion/core/models/forms/quiz-test-detail.form";

import { Component, Input } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { convertDateTimeToBuddhistFormat } from "@shared/functions";
import { DAYJS_DATE_FORMAT_SLASH } from "@shared/constants/date-time";

@Component({
	selector: "app-detail-form-tab-view",
	templateUrl: "./detail-form-tab-view.component.html",
	styleUrls: ["./detail-form-tab-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class DetailFormTabViewComponent {
	@Input() quizTestDetailForm: FormGroup<QuizTestDetailForm>;
	@Input() statusOptions: AutoCompleteOption<IStatus>[] = [];
	renderStatusName(status: number) {
		const findData = this.statusOptions.find(e => e.id === status);
		if (findData) {
			return findData.value as string;
		}
		return "";
	}

  convertDateTimeToBuddhistFormat(dateValue: Date) {
    return  convertDateTimeToBuddhistFormat(dateValue, DAYJS_DATE_FORMAT_SLASH)
  }
}
