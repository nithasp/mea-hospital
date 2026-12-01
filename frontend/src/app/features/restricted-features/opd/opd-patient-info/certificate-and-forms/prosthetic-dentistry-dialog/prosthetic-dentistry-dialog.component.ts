import { Component } from "@angular/core";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { IToggleGroup } from "@ui/button-toggle/button-toggle.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-prosthetic-dentistry-dialog",
	templateUrl: "./prosthetic-dentistry-dialog.component.html",
	styleUrls: ["./prosthetic-dentistry-dialog.component.scss"]
})
export class ProstheticDentistryDialogComponent {
	latestUpdatedAt?: string;
	latestUpdatedBy?: IRecordedBy;

	languageOptions: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			value: "TH",
			data: null
		},
		{
			id: 2,
			value: "EN",
			data: null
		}
	];

	FormsOptions: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			value: "Medical Certificate",
			data: null
		},
		{
			id: 2,
			value: "Medical Certificate Mother & Child",
			data: null
		},
		{
			id: 3,
			value: "Insurance Form Part A",
			data: null
		}
	];

	queueData: IToggleGroup[] = [
		{
			id: 1,
			value: "1"
		},
		{
			id: 2,
			value: "2"
		},
		{
			id: 3,
			value: "3"
		},
		{
			id: 4,
			value: "4"
		},
		{
			id: 5,
			value: "5"
		},
		{
			id: 6,
			value: "6"
		},
		{
			id: 7,
			value: "7"
		},
		{
			id: 8,
			value: "8"
		}
	];
}
