import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { ReferralFormModel } from "@shared/models/forms/opd-certificate-and-form.form";
import { VisitViewModel } from "@shared/models/view/visit.view";

@Component({
	selector: "app-referral-form-report",
	templateUrl: "./referral-form-report.component.html",
	styleUrls: ["./referral-form-report.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class ReferralFormReportComponent extends BaseComponent {
	@Input() certFormData: ReferralFormModel;
	@Input() currentPatientVisit: VisitViewModel;

	ageDisplayFormatEnum = AgeDisplayFormatEnum;

	constructor() {
		super();
	}
}
