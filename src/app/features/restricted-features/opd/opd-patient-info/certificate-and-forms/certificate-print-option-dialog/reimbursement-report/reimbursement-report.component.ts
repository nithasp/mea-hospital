import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ReimbursementFormModel } from "@shared/models/forms/opd-certificate-and-form.form";
import { VisitViewModel } from "@shared/models/view/visit.view";

@Component({
	selector: "app-reimbursement-report",
	templateUrl: "./reimbursement-report.component.html",
	styleUrls: ["./reimbursement-report.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class ReimbursementReportComponent extends BaseComponent {
	@Input() certFormData: ReimbursementFormModel;
	@Input() currentPatientVisit: VisitViewModel;

	constructor() {
		super();
	}
}
