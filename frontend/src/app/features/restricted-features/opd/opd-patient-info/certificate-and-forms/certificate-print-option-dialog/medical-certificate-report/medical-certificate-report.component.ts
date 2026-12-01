import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { MedCertMotherAndChildFormModel } from "@shared/models/forms/opd-certificate-and-form.form";
import { VisitViewModel } from "@shared/models/view/visit.view";

@Component({
	selector: "app-medical-certificate-report",
	templateUrl: "./medical-certificate-report.component.html",
	styleUrls: ["./medical-certificate-report.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class MedicalCertificateReportComponent extends BaseComponent {
	@Input() certFormData: MedCertMotherAndChildFormModel;
	@Input() currentPatientVisit: VisitViewModel;

	ageDisplayFormatEnum = AgeDisplayFormatEnum;

	constructor() {
		super();
	}
}
