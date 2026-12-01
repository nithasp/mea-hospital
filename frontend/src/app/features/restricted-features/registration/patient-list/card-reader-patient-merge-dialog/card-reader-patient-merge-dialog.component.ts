import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ICardReaderColumnData, ICardReaderMergePatientData } from "@shared/models/interfaces/base/ICardReader";
import { CardReaderDecodedDataViewModel } from "@shared/models/view/card-reader-decoded-data.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

import { MergePatientModalComponent } from "../merge-patient-modal/merge-patient-modal.component";

@Component({
	selector: "app-card-reader-patient-merge-dialog",
	templateUrl: "./card-reader-patient-merge-dialog.component.html",
	styleUrls: ["./card-reader-patient-merge-dialog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class CardReaderPatientMergeDialogComponent extends BaseComponent implements OnInit {
	isUpdate = false;
	isLoading = false;
	patientColumnData: ICardReaderMergePatientData[] = [];
	cardReaderPatientData: CardReaderDecodedDataViewModel[];
	selectedCardData: CardReaderDecodedDataViewModel = {} as CardReaderDecodedDataViewModel;
	mergeColumns: {
		columnName: string;
		columnKey: keyof CardReaderDecodedDataViewModel;
		columnValueKey: keyof CardReaderDecodedDataViewModel;
	}[] = [
		{
			columnName: "Information",
			columnKey: "patientIdUlid",
			columnValueKey: "patientIdUlid"
		},
		{
			columnName: "Title",
			columnKey: "title",
			columnValueKey: "title"
		},
		{
			columnName: "First Name",
			columnKey: "firstName",
			columnValueKey: "firstName"
		},
		{
			columnName: "Middle Name",
			columnKey: "middleName",
			columnValueKey: "middleName"
		},
		{
			columnName: "Last Name",
			columnKey: "lastName",
			columnValueKey: "lastName"
		},
		{
			columnName: "Title Thai",
			columnKey: "title_th",
			columnValueKey: "title_th"
		},
		{
			columnName: "First Name Thai",
			columnKey: "firstName_th",
			columnValueKey: "firstName_th"
		},
		{
			columnName: "Middle Name Thai",
			columnKey: "middleName_th",
			columnValueKey: "middleName_th"
		},
		{
			columnName: "Last Name Thai",
			columnKey: "lastName_th",
			columnValueKey: "lastName_th"
		},
		{
			columnName: "Date of Birth",
			columnKey: "dateOfBirth",
			columnValueKey: "dateOfBirth"
		},
		{
			columnName: "Citizen ID",
			columnKey: "citizenCardNo",
			columnValueKey: "citizenCardNo"
		}
	];

	constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<MergePatientModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: { patientData: CardReaderDecodedDataViewModel[]; patientId?: string }
	) {
		super();
	}

	ngOnInit() {
		this.cardReaderPatientData = this.data.patientData;
		this.modifyResponseForCardReaderPatient();
	}

	modifyResponseForCardReaderPatient() {
		this.mergeColumns.forEach(item => {
			this.patientColumnData.push({
				columnName: item.columnName,
				columnData: this.getColumnDataArray(this.cardReaderPatientData, item),
				columnDisplayKey: item.columnKey,
				columnValueKey: item.columnValueKey
			});
		});
	}

	getColumnDataArray(
		patientData: CardReaderDecodedDataViewModel[],
		col: {
			columnName: string;
			columnKey: keyof CardReaderDecodedDataViewModel;
			columnValueKey: keyof CardReaderDecodedDataViewModel;
		}
	): ICardReaderColumnData[] {
		if (!patientData.length) return [] as ICardReaderColumnData[];
		let colData: ICardReaderColumnData[] = [];
		patientData.forEach((item: CardReaderDecodedDataViewModel) => {
			colData.push({
				displayValue: col.columnKey == "patientIdUlid" ? "All" : ((item as any)[col.columnKey] as string),
				value: (item as any)[col.columnValueKey] as string | boolean | number,
				patientIdUlid: item.patientIdUlid,
				key: col.columnKey,
				isSelected: false,
				patientData: item
			});
		});
		return colData;
	}

	onClose(isDiscard = false) {
		this.matDialogRef.close({ isDiscard, updatedData: null });
	}

	onUpdate() {
		this.patientColumnData.forEach(item => {
			const data = item.columnData[0];
			if (data.isSelected) {
				(this.selectedCardData as any)[data.key] = data.value;
			}
		});

		this.matDialogRef.close({ isDiscard: false, updatedData: this.selectedCardData });
	}

	onSelectionChange(
		event: any,
		rowData: ICardReaderColumnData,
		columnIndex: number,
		columnData: ICardReaderColumnData[],
		columnDataIndex: number
	) {
		const isChecked = !!event.target.value;
		rowData.isSelected = isChecked;
		this.patientColumnData[columnIndex].columnData = columnData.map(ele => {
			if (ele.patientIdUlid != rowData.patientIdUlid) ele.isSelected = false;
			return ele;
		});
		// this.patientColumnDataCopy = JSON.parse(JSON.stringify(this.patientColumnData));
		if (rowData.displayValue == "All") this.ifAllSelect(rowData.patientIdUlid, isChecked, columnDataIndex);
		else
			this.patientColumnData
				?.find((item: any) => item.columnName == "Information")
				?.columnData.forEach((item: any) => (item.isSelected = false));
	}

	ifAllSelect(patientIdUlid: string, isChecked: boolean, columnDataIndex: number) {
		this.patientColumnData.forEach(item => {
			item.columnData.forEach((ele: ICardReaderColumnData) => {
				ele.isSelected = patientIdUlid === ele.patientIdUlid && isChecked;
			});
		});
	}
}
