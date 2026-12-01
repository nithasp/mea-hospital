import { Component, EventEmitter, Input, Output } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { PatientContactInfoMobileFormModel } from "@shared/models/forms/contact-person.form";

@Component({
	selector: "app-contact-mobile-numbers-card",
	templateUrl: "./contact-mobile-numbers-card.component.html",
	styleUrls: ["./contact-mobile-numbers-card.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class ContactMobileNumbersCardComponent {
	@Input() formData: PatientContactInfoMobileFormModel[] = [];
	@Input() editIndex: number;
	@Input() mode: "view" | "edit" = "view";

	@Output() editClicked = new EventEmitter<{
		index: number | null;
		data: PatientContactInfoMobileFormModel;
	}>();
	@Output() deleteClicked = new EventEmitter<number>();

	onEditClicked(index: number, mobileNumberData: PatientContactInfoMobileFormModel) {
		this.editClicked.emit({ index, data: mobileNumberData });
	}

	onDeleteClicked(index: number) {
		this.deleteClicked.emit(index);
	}
}
