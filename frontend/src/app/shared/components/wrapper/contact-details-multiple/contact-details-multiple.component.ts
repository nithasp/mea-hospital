import { Component, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { IndividualContactDetailsComponent } from "./individual-contact-details/individual-contact-details.component";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { ContactDetailsForm } from "@shared/models/forms/contact-details.form";
import { IconComponent } from "@ui/icon/icon.component";
import { ButtonComponent } from "@ui/button/button.component";

@Component({
	selector: "app-contact-details-multiple",
	standalone: true,
	imports: [CommonModule, IndividualContactDetailsComponent, TranslocoModule, ButtonComponent, IconComponent],
	templateUrl: "./contact-details-multiple.component.html",
	styleUrls: ["./contact-details-multiple.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class ContactDetailsMultipleComponent {
	@Input({ required: true }) contactDetailsFormArray: FormArray<FormGroup<ContactDetailsForm>>;

	constructor(private fb: FormBuilder) {}

	public addRow() {
		const newFormRow = this.fb.group(new ContactDetailsForm());

		this.contactDetailsFormArray.push(newFormRow);
	}

	public deleteHandler(index: number) {
		this.contactDetailsFormArray.removeAt(index);
	}
}
