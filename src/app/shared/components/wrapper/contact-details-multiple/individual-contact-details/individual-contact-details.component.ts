import { Component, EventEmitter, Input, Output } from "@angular/core";
import { CommonModule } from "@angular/common";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { FormGroup } from "@angular/forms";
import { ContactDetailsForm } from "@shared/models/forms/contact-details.form";
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { Country } from "ngx-mat-intl-tel-input/lib/model/country.model";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-individual-contact-details",
	standalone: true,
	imports: [CommonModule, TranslocoModule, InputTextComponent, InputTelComponent, IconComponent],
	templateUrl: "./individual-contact-details.component.html",
	styleUrls: ["./individual-contact-details.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class IndividualContactDetailsComponent {
	@Input({ required: true }) contactDetailsFormGroup: FormGroup<ContactDetailsForm>;
	@Input({ required: true }) index: number;

	@Output() deleteClicked = new EventEmitter<number>();

	setCountryCodeForPhoneNumber(selectedCountry: Country) {
		this.contactDetailsFormGroup.controls.extension.patchValue(selectedCountry.dialCode);
	}

	public deleteHandler() {
		this.deleteClicked.emit(this.index);
	}
}
