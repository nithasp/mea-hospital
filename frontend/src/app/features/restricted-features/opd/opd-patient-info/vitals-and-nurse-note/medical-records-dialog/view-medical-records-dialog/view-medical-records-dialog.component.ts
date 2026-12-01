import { Component } from "@angular/core";
import { FormControl } from "@angular/forms";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-view-medical-records-dialog",
	templateUrl: "./view-medical-records-dialog.component.html",
	styleUrls: ["./view-medical-records-dialog.component.scss"]
})
export class ViewMedicalRecordsDialogComponent {
	inputDateWithValue = new FormControl("8/4/2023");
	recordData = [
		{
			value: "Internal",
			label: "Internal",
			checked: true
		},
		{
			value: "External",
			label: "External",
			checked: false
		}
	];
	options: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			value: "Lorem ipsum dolor sit amet consectetur, adipisicing elit Eaque libero",
			data: null
		},
		{
			id: 2,
			value: "test 2",
			data: null
		},
		{
			id: 3,
			value: "test 3",
			data: null
		},
		{
			id: 4,
			value: "test 4",
			data: null
		},
		{
			id: 5,
			value: "test 5",
			data: null
		},
		{
			id: 6,
			value: "test 6",
			data: null
		},
		{
			id: 7,
			value: "test 7",
			data: null
		},
		{
			id: 8,
			value: "test 8",
			data: null
		}
	];
}
