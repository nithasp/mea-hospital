import { of } from "rxjs";
import { DeleteMedicalRecordsDialogComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/medical-records-dialog/delete-medical-records-dialog/delete-medical-records-dialog.component";
import { ViewMedicalRecordsDialogComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/medical-records-dialog/view-medical-records-dialog/view-medical-records-dialog.component";

import { AfterViewInit, Component, TemplateRef, ViewChild } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { DIALOG_WIDTH, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

interface medicalRecords {
	pinID: string;
	recordID: number;
	recordType: string;
	recordName: string;
	createAt: string;
	uploadedBy: string;
	note: string;
	action: null;
}

@Component({
	selector: "app-medical-records-dialog",
	templateUrl: "./medical-records-dialog.component.html",
	styleUrls: ["./medical-records-dialog.component.scss"]
})
export class MedicalRecordsDialogComponent implements AfterViewInit {
	constructor(private matDialog: MatDialog) {}

	inputDateWithValue = new FormControl("8/4/2023");
	@ViewChild("pin") pin: TemplateRef<any>;
	@ViewChild("recordType") recordType: TemplateRef<any>;
	@ViewChild("action") action: TemplateRef<any>;
	columns: ITableColumn<medicalRecords>[] = [];
	inputDate = new FormControl("", [Validators.required]);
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

	list = [
		{
			recordID: 38622,
			recordName: "Record Name Lorem ipsummm...",
			createAt: "2023-05-08 13:02",
			uploadedBy: "Dr. Yodman Supi",
			note: "Record Name Lorem ipsummm  lorem..."
		},
		{
			recordID: 38622,
			recordName: "Record Name Lorem ipsummm...",
			createAt: "2023-05-08 13:02",
			uploadedBy: "Dr. Yodman Supi",
			note: "Record Name Lorem ipsummm  lorem..."
		},
		{
			recordID: 38622,
			recordName: "Record Name Lorem ipsummm...",
			createAt: "2023-05-08 13:02",
			uploadedBy: "Dr. Yodman Supi",
			note: "Record Name Lorem ipsummm  lorem..."
		},
		{
			recordID: 38622,
			recordName: "Record Name Lorem ipsummm...",
			createAt: "2023-05-08 13:02",
			uploadedBy: "Dr. Yodman Supi",
			note: "Record Name Lorem ipsummm  lorem..."
		}
	];

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("Pin"),
				valueFieldPath: null,
				fieldId: "pinID",
				width: "2%",
				cellTemplate: this.pin
			},
			{
				columnLabel: of("Record ID"),
				valueFieldPath: ["recordID"],
				fieldId: "recordID",
				width: "7%"
			},
			{
				columnLabel: of("Record Type"),
				valueFieldPath: ["recordType"],
				fieldId: "recordType",
				width: "5%",
				cellTemplate: this.recordType
			},
			{
				columnLabel: of("Record Name"),
				valueFieldPath: ["recordName"],
				fieldId: "recordName",
				width: "12%"
			},
			{
				columnLabel: of("Create at"),
				valueFieldPath: ["createAt"],
				fieldId: "createAt",
				width: "13%"
			},
			{
				columnLabel: of("Uploaded by"),
				valueFieldPath: ["uploadedBy"],
				fieldId: "uploadedBy",
				width: "10%"
			},
			{
				columnLabel: of("Note"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "12%"
			},
			{
				columnLabel: of("Action"),
				valueFieldPath: null,
				fieldId: "action",
				width: "10%",
				cellTemplate: this.action
			}
		];
	}

	deleteMedicalRecordsDialog() {
		const dialogRef = this.matDialog.open(DeleteMedicalRecordsDialogComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH
			// data: {}
		});
	}

	viewMedicalRecordsDialog() {
		const dialogRef = this.matDialog.open(ViewMedicalRecordsDialogComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM
			// data: {}
		});
	}
}
