import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-print-option-dialog",
	templateUrl: "./print-option-dialog.component.html",
	styleUrls: ["./print-option-dialog.component.scss"]
})
export class PrintOptionDialogComponent {
	activeLanguage: string = "";
	translationLanguageEnum = TranslationLanguageEnum;

	isUpdatingLanguage = false;

	constructor(
		@Inject(MAT_DIALOG_DATA)
		public data: { appointmentNote: string; isConsultationTransfer: boolean }
	) {}

	options: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			value: "Certificate & Form All",
			data: null
		},
		{
			id: 2,
			value: "V/S / Nurse Note",
			data: null
		},
		{
			id: 3,
			value: "CC, PI, PE, Dx",
			data: null
		},
		{
			id: 4,
			value: "Patient Order",
			data: null
		},
		{
			id: 5,
			value: "Appointment",
			data: null
		}
	];
}
