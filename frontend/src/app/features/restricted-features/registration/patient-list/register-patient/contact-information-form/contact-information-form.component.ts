import { ContactMobileNumbersFormComponent } from "src/app/features/restricted-features/registration/patient-list/register-patient/contact-information-form/contact-mobile-numbers-form/contact-mobile-numbers-form.component";

import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { EMAIL_PATTERN } from "@shared/constants/form-field";
import { PatientContactDetailViewModel } from "@shared/models/view/patient.view";

@Component({
	selector: "app-contact-information-form",
	templateUrl: "./contact-information-form.component.html",
	styleUrls: ["./contact-information-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class ContactInformationFormComponent implements OnInit {
	@Input() isEditAllowed: boolean;
	@Input() patientContactDetails?: PatientContactDetailViewModel;
	@ViewChild("contactMobileNumbersFormComponentRef")
	contactMobileNumbersFormComponentRef: ContactMobileNumbersFormComponent;

	emailControl = new FormControl<string | null>(null, [Validators.email, Validators.pattern(EMAIL_PATTERN)]);

	ngOnInit() {
		if (this.patientContactDetails) {
			this.emailControl.patchValue(this.patientContactDetails.email);
		}
	}
}
