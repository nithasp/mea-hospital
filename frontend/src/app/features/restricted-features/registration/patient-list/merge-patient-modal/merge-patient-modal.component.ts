import { finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { IColumnData, IMergePatientData } from "@shared/models/interfaces/computed/IMergePatient";
import { IMergePatientPayload } from "@shared/models/interfaces/http/IPatient";
import { MergePatientPayload } from "@shared/models/payload/patient.payload";
import { MergePatientModel, PatientViewModel } from "@shared/models/view/patient.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { MergePatientWrapperService } from "@shared/services/local-services/wrapper/merge-patient-wrapper.service";

@Component({
	selector: "app-merge-patient-modal",
	templateUrl: "./merge-patient-modal.component.html",
	styleUrls: ["./merge-patient-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class MergePatientModalComponent extends BaseComponent implements OnInit {
	isUpdate = false;
	isLoading = false;
	patientData: PatientViewModel[] = [];
	selectedPatients: MergePatientModel[] | PatientViewModel[] = [];
	list = [];
	selectedPatientIdUlid: string;
	selectedPatientColumnDataIndex: number;
	organizationId: string;
	patientColumnData: IMergePatientData[] = [];
	patientColumnDataCopy: IMergePatientData[] = [];
	mergeColumns: { columnName: string; columnKey: keyof PatientViewModel; columnValueKey: keyof PatientViewModel }[] = [
		{
			columnName: "Information",
			columnKey: "idUlid",
			columnValueKey: "idUlid"
		},
		{
			columnName: "Profile Photo",
			columnKey: "avatarSrc",
			columnValueKey: "profilePicDocIdUlid"
		},
		{
			columnName: "Patient ID No.",
			columnKey: "patientId",
			columnValueKey: "patientId"
		},
		{
			columnName: "Title",
			columnKey: "title",
			columnValueKey: "titleId"
		},
		{
			columnName: "First Name",
			columnKey: "firstName",
			columnValueKey: "firstName"
		},
		{
			columnName: "First Name TH",
			columnKey: "firstName_th",
			columnValueKey: "firstName_th"
		},
		{
			columnName: "Middle Name",
			columnKey: "middleName",
			columnValueKey: "middleName"
		},
		{
			columnName: "Middle Name TH",
			columnKey: "middleName_th",
			columnValueKey: "middleName_th"
		},
		{
			columnName: "Last Name",
			columnKey: "lastName",
			columnValueKey: "lastName"
		},
		{
			columnName: "Last Name TH",
			columnKey: "lastName_th",
			columnValueKey: "lastName_th"
		},
		{
			columnName: "Citizen ID Card #",
			columnKey: "citizenId",
			columnValueKey: "citizenId"
		},
		{
			columnName: "Passport #",
			columnKey: "passport",
			columnValueKey: "passport"
		},
		{
			columnName: "Non Thai Identification Card",
			columnKey: "nonThaiId",
			columnValueKey: "nonThaiId"
		},
		{
			columnName: "Sex",
			columnKey: "gender",
			columnValueKey: "genderId"
		},
		{
			columnName: "Date of Birth",
			columnKey: "dob",
			columnValueKey: "dob"
		},
		{
			columnName: "Age",
			columnKey: "age",
			columnValueKey: "age"
		},
		{
			columnName: "Time of Birth",
			columnKey: "dobTime",
			columnValueKey: "dobTime"
		}
	];
	ageDisplayFormatEnum = AgeDisplayFormatEnum;

	constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private mergePatientWrapperService: MergePatientWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private matDialogRef: MatDialogRef<MergePatientModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: { selectedPatient: PatientViewModel[]; isMerge: boolean; patientId?: string }
	) {
		super();
	}

	ngOnInit() {
		this.getCompanyDetails();
		if (this.data?.isMerge) {
			this.selectedPatients = this.data?.selectedPatient as PatientViewModel[];
			this.modifyResponseForMergePatient();
		} else this.getUnmergePatientDetails();
	}

	getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (!data.idUlid) return;
					this.organizationId = data.idUlid;
				}
			});
	}

	getUnmergePatientDetails() {
		this.isLoading = true;
		this.mergePatientWrapperService
			.mergePatientDetails(this.organizationId, this.data?.patientId as string)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.selectedPatients = response;
					this.modifyResponseForMergePatient();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	modifyResponseForMergePatient() {
		this.mergeColumns.forEach(ele => {
			this.patientColumnData.push({
				columnName: ele.columnName,
				columnData: this.getColumnDataArray(this.selectedPatients, ele),
				columnDisplayKey: ele.columnKey,
				columnValueKey: ele.columnValueKey
			});
		});
		this.patientColumnDataCopy = JSON.parse(JSON.stringify(this.patientColumnData));
	}

	getColumnDataArray(
		patientData: PatientViewModel[] | MergePatientModel[],
		col: {
			columnName: string;
			columnKey: keyof PatientViewModel | keyof MergePatientModel;
			columnValueKey: keyof PatientViewModel | keyof MergePatientModel;
		}
	): IColumnData[] {
		const singlePatient = this.data.selectedPatient[0];
		if (!patientData.length) return [] as IColumnData[];
		let colData: IColumnData[] = [];
		patientData.forEach((item: PatientViewModel | MergePatientModel) => {
			colData.push({
				isUnmerge: (item as MergePatientModel)?.logs?.length
					? (item as MergePatientModel)?.logs?.findIndex(
							i => i.fieldName === col.columnKey && i.subPatientIdUlid === item.idUlid
					  ) > -1
					: false,
				isSelected: false,
				patientData: item,
				isHideCheckBox: col.columnKey !== "idUlid",
					// !this.data.isMerge ||
					// !this.data.selectedPatient.some(
					// 	item =>
					// 		item[col.columnKey as keyof PatientViewModel] !== singlePatient[col.columnKey as keyof PatientViewModel]
					// ),
				displayValue: col.columnKey == "idUlid" ? "All" : ((item as any)[col.columnKey] as string),
				value: (item as any)[col.columnValueKey] as string | boolean | number,
				patientIdUlid: item.idUlid,
				key: col.columnKey
			});
		});
		return colData;
	}

	//TODO: REMOVE SWAP LOGIC
	swap(arr: IColumnData[], firstItem: IColumnData, itemToBeSwapped: IColumnData) {
		var copy = arr.slice();
		copy[arr.indexOf(firstItem)] = itemToBeSwapped;
		copy[arr.indexOf(itemToBeSwapped)] = firstItem;
		return copy;
	}

	swapPositionOfSelectedPatient() {
		this.patientColumnDataCopy.forEach(item => {
			item.columnData = this.swap(
				item.columnData,
				item.columnData[0],
				item.columnData[this.selectedPatientColumnDataIndex]
			);
		});
	}

	onSelectionChange(
		event: any,
		rowData: IColumnData,
		columnIndex: number,
		columnData: IColumnData[],
		columnDataIndex: number
	) {
		const isChecked = !!event.target.value;
		rowData.isSelected = isChecked;
		this.patientColumnData[columnIndex].columnData = columnData.map(ele => {
			if (ele.patientIdUlid != rowData.patientIdUlid) ele.isSelected = false;
			return ele;
		});
		this.patientColumnDataCopy = JSON.parse(JSON.stringify(this.patientColumnData));
		if (rowData.key == "patientId") {
			this.selectedPatientIdUlid = rowData.patientIdUlid;
			this.selectedPatientColumnDataIndex = columnDataIndex;
		}
		if (rowData.displayValue == "All") this.ifAllSelect(rowData.patientIdUlid, isChecked, columnDataIndex);
		else
			this.patientColumnData
				?.find((item: any) => item.columnName == "All")
				?.columnData.forEach((item: any) => (item.isSelected = false));
	}

	ifAllSelect(patientIdUlid: string, isChecked: boolean, columnDataIndex: number) {
		this.patientColumnData.forEach(item => {
			item.columnData.forEach((ele: IColumnData) => {
				ele.isSelected = patientIdUlid === ele.patientIdUlid && isChecked;
			});
		});
		this.selectedPatientIdUlid = patientIdUlid;
		this.selectedPatientColumnDataIndex = columnDataIndex;
		if (this.selectedPatientColumnDataIndex) this.swapPositionOfSelectedPatient();
	}

	onClose(isCloseOnResponse = false) {
		this.matDialogRef.close(isCloseOnResponse);
	}

	onMergePatient() {
		this.patientColumnDataCopy = JSON.parse(JSON.stringify(this.patientColumnData));
		if (this.selectedPatientColumnDataIndex) this.swapPositionOfSelectedPatient();
		if (this.validatePatientDetails()) {
			this.utilityService.showSnackBarCloseLabel("Please select required fields to merge patient", "error");
			return;
		}
		this.isUpdate = true;
		const patientPayload = this.getPayload();
		const destinationPatient = MergePatientPayload.mapForPayload(patientPayload[0]);
		this.patientColumnDataCopy.forEach(column => {
			column.columnData.forEach(data => {
				if (data.patientIdUlid === destinationPatient.patientIdUlid && data.isHideCheckBox) {
					(destinationPatient as any)[column.columnDisplayKey] = (data.patientData as any)[
						column.columnValueKey
					] as string;
				}
			});
		});
		const subPatients = patientPayload
			.filter(item => item.idUlid !== destinationPatient.patientIdUlid)
			.map(ele => MergePatientPayload.mapForSubPatients(ele));
		const payload: IMergePatientPayload = { mainPatient: destinationPatient, subPatients: subPatients };
		if (!this.validateMainPatientPayload(payload.mainPatient)) return;
		this.mergePatientWrapperService
			.mergePatient(this.organizationId, payload.mainPatient.patientIdUlid, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isUpdate = false;
				})
			)
			.subscribe({
				next: response => {
					this.utilityService.showSnackBarCloseLabel(
						this.translocoService.translate(`Patient merged successfully.`, {}, "registration")
					);
					this.onClose(true);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	validatePatientDetails() {
		let isInvalid = false;
		this.patientColumnData.some(item => {
			return (isInvalid =
				item.columnData.filter((ele: IColumnData) => !ele.isSelected && !ele.isHideCheckBox && ele.key !== "idUlid")
					.length === item.columnData.length);
		});
		return isInvalid;
	}

	validateMainPatientPayload(mainPatient: MergePatientPayload) {
		if (!mainPatient.firstName && !mainPatient.firstName_th) {
			this.utilityService.showSnackBarCloseLabel(
				this.translocoService.translate(`Please select first name or first name TH.`),
				"error"
			);
			this.isUpdate = false;
			return false;
		}
		return true;
	}

	getPayload() {
		let obj = new Array(this.data.selectedPatient.length).fill(null).map(o => ({} as any));
		return this.patientColumnDataCopy.reduce((cur, next) => {
			next.columnData.forEach((column, index) => {
				if (index !== 0) {
					cur[index]["idUlid"] = column.patientIdUlid || null;
					cur[index]["patientId"] = column.patientData.patientId || null;
				}
				if (column.isSelected && column.key !== "idUlid") {
					cur[0][column.key] = column.value || null;
					if (column.key == "patientId") cur[0]["idUlid"] = column.patientIdUlid || null;
					if (index !== 0) {
						cur[index][column.key] = column.value || null;
						if (!cur[index].hasOwnProperty("changedKeys")) {
							cur[index]["changedKeys"] = [];
						}
						cur[index]["changedKeys"].push(column.key !== "avatarSrc" ? column.key : "profilePicDocId");
					}
				} else if (!column.isSelected && column.key === "patientId") {
					if (index !== 0) {
						cur[index][column.key] = column.value || null;
						if (!cur[index].hasOwnProperty("changedKeys")) {
							cur[index]["changedKeys"] = [];
						}
						cur[index]["changedKeys"].push(column.key);
					}
				}
			});
			return cur;
		}, obj);
	}

	onUnmergePatient() {
		this.isUpdate = true;
		this.mergePatientWrapperService
			.unmergePatient(this.organizationId, this.data?.patientId as string)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isUpdate = false;
				})
			)
			.subscribe({
				next: response => {
					this.onClose(true);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
