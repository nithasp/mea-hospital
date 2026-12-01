import { Component, Input } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { CertAndFormGroup } from "@shared/models/forms/opd-certificate-and-form.form";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";

@Component({
	selector: "app-declaration-intent-and-consent",
	templateUrl: "./declaration-intent-and-consent.component.html",
	styleUrls: ["./declaration-intent-and-consent.component.scss"]
})
export class DeclarationIntentAndConsentComponent {
	@Input() certAndFormGroup: FormGroup<CertAndFormGroup>;
	public identificationNumber: IRadio[] = [
		{
			value: "id_no",
			label: "Identification Number"
		},
		{
			value: "other",
			label: "Other"
		}
	];
	public signName: IRadio[] = [
		{
			value: "patient",
			label: "Patient"
		},
		{
			value: "on_be_half_of",
			label: "On Be half of"
		}
	];
	public changeResultType(data: any) {}
}
