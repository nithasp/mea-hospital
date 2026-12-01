import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { getCurrentLocalDateTime } from "@shared/functions";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IDateRange } from "../interfaces/base/IBase";
import { IMasterData } from "../interfaces/base/IMasterData";
import { MedicalCodeChildViewModal } from "../view/medical-code-child.view";

export interface IReportOpdAndIpdReportFilters {
	serviceTypeAll: FormControl<boolean | null>;
	serviceTypeOpd: FormControl<boolean | null>;
	serviceTypeIpd: FormControl<boolean | null>;
	paymentTypeAll: FormControl<boolean | null>;
	paymentTypes: FormArray<FormGroup<IMasterDataEnumType>>;
	paymentType: FormControl<number | null>;
	patientStatusOnDischarge: FormControl<string | null>;
	dischargeType: FormControl<string | null>;
	payorPlan: FormControl<number | null>;
	payorPlanName: FormControl<string | null>;
	completedType: FormControl<number | null>;
	completedTypeName: FormControl<string | null>;
	visitOrAdmitDateType: FormControl<"Current Date" | "Date Range" | null>;
	visitOrAdmitDateRange: FormControl<IDateRange | null>;
	visitOrAdmitExactDate: FormControl<string | null>;
	visitOrAdmitStartTime: FormControl<string | null>;
	visitOrAdmitEndTime: FormControl<string | null>;
	icdDiagnosisParent: FormControl<number | null>;
	icdDiagnosisChild: FormControl<number[] | null>;
	icdType: FormControl<string | null>;
	icdChildData: FormControl<Array<MedicalCodeChildViewModal> | null>;
	institutionUuid: FormControl<string | null>;
	departmentUuids: FormControl<Array<string> | null>;
	stationUuids: FormControl<Array<string> | null>;
	doctorUuid: FormControl<string | null>;
	employeeDepartmentUuid: FormControl<string | null>;
	genderTypes: FormArray<FormGroup<IMasterDataEnumType>>;
	patientTypeAll: FormControl<boolean | null>;
	patientTypeNew: FormControl<boolean | null>;
	patientTypeOld: FormControl<boolean | null>;
	priorityTypeAll: FormControl<boolean | null>;
	priorityTypes: FormArray<FormGroup<IMasterDataEnumTypeV2>>;
	visitStatusAll: FormControl<boolean | null>;
	visitStatuses: FormArray<FormGroup<IMasterDataEnumType>>;
	patientBilling: FormControl<number | null>;
	patientBillingCode: FormControl<string | null>;
	billingStatusAll: FormControl<boolean | null>;
	billingStatuses: FormArray<FormGroup<IMasterDataEnumType>>;

	orderDateType: FormControl<"Current Date" | "Date Range" | null>;
	orderDateRange: FormControl<IDateRange | null>;
	orderDateExactDate: FormControl<string | null>;
	orderDateStartTime: FormControl<string | null>;
	orderDateEndTime: FormControl<string | null>;

	ageGroupAll: FormControl<boolean | null>;
	ageGroupFrom: FormControl<number | null>;
	ageGroupTo: FormControl<number | null>;

	report_type: FormControl<string | null>;

	orderSourcesId: FormControl<Array<number> | null>;
	orderSource: FormControl<Array<string> | null>;
	orderType: FormControl<Array<string> | null>;
	itemTypes: FormControl<Array<number> | null>;
	itemType: FormControl<Array<string> | null>;
	departmentUuid: FormControl<string | null>;
	stationUuid: FormControl<string | null>;

	orderStatusAll: FormControl<boolean | null>;
	orderStatusPending: FormControl<boolean | null>;
	orderStatusCancelled: FormControl<boolean | null>;
	orderStatusCompleted: FormControl<boolean | null>;

	orderItemStatusId: FormControl<Array<number> | null>;
	orderItemStatuses: FormControl<Array<string> | null>;
	orderItemStatus: FormControl<string | null>;
	reportSelectedLangs: FormControl<string | null>;

	orRequestStatusAll: FormControl<boolean | null>;
	orRequestStatusPending: FormControl<boolean | null>;
	orRequestStatusSchedule: FormControl<boolean | null>;
	orRequestStatusReSchedule: FormControl<boolean | null>;
	orRequestStatusCancelled: FormControl<boolean | null>;
	orRequestStatusCompleted: FormControl<boolean | null>;

	patientManagementTypeAll: FormControl<boolean | null>;
	patientManagementTypeConsult: FormControl<boolean | null>;
	patientManagementTypeTransfer: FormControl<boolean | null>;

	visitTypeAll: FormControl<boolean | null>;
	visitTypes: FormArray<FormGroup<IMasterDataEnumType>>;

	requestdoctorUuid: FormControl<string | null>;
	orderRequestDateExactDate: FormControl<string | null>;
}

export interface IMasterDataEnumType {
	metaData: FormControl<IMasterData | null>;
	checked: FormControl<boolean | null>;
}

export interface IMasterDataEnumTypeV2 {
	metaData: FormControl<AutoCompleteOption<any> | null>;
	checked: FormControl<boolean | null>;
}

export class ReportOpdAndIpdReportFiltersForm implements IReportOpdAndIpdReportFilters {
	serviceTypeAll: FormControl<boolean | null> = new FormControl(null);
	serviceTypeOpd: FormControl<boolean | null> = new FormControl(null);
	serviceTypeIpd: FormControl<boolean | null> = new FormControl(null);
	paymentTypeAll: FormControl<boolean | null> = new FormControl(null);
	paymentTypes: FormArray<FormGroup<IMasterDataEnumType>> = new FormArray<FormGroup<IMasterDataEnumType>>([]);
	paymentType: FormControl<number | null> = new FormControl(null);
	patientStatusOnDischarge: FormControl<string | null> = new FormControl(null);
	dischargeType: FormControl<string | null> = new FormControl(null);
	payorPlan: FormControl<number | null> = new FormControl(null);
	payorPlanName: FormControl<string | null> = new FormControl(null);
	completedType: FormControl<number | null> = new FormControl(null);
	completedTypeName: FormControl<string | null> = new FormControl(null);
	visitOrAdmitDateType: FormControl<"Current Date" | "Date Range" | null> = new FormControl("Current Date");
	visitOrAdmitDateRange: FormControl<IDateRange | null> = new FormControl(null, Validators.required);
	visitOrAdmitExactDate: FormControl<string | null> = new FormControl(null, Validators.required);
	visitOrAdmitStartTime: FormControl<string | null> = new FormControl(null);
	visitOrAdmitEndTime: FormControl<string | null> = new FormControl(null);
	icdDiagnosisParent: FormControl<number | null> = new FormControl(null);
	icdDiagnosisChild: FormControl<number[] | null> = new FormControl([]);
	icdType: FormControl<string | null> = new FormControl(null);
	icdChildData: FormControl<Array<MedicalCodeChildViewModal> | null> = new FormControl(null);
	institutionUuid: FormControl<string | null> = new FormControl(null);
	departmentUuids: FormControl<Array<string> | null> = new FormControl(null);
	stationUuids: FormControl<Array<string> | null> = new FormControl(null);
	doctorUuid: FormControl<string | null> = new FormControl(null);
	employeeDepartmentUuid: FormControl<string | null> = new FormControl(null);
	genderTypes: FormArray<FormGroup<IMasterDataEnumType>> = new FormArray<FormGroup<IMasterDataEnumType>>([]);
	patientTypeAll: FormControl<boolean | null> = new FormControl(null);
	patientTypeNew: FormControl<boolean | null> = new FormControl(null);
	patientTypeOld: FormControl<boolean | null> = new FormControl(null);
	priorityTypeAll: FormControl<boolean | null> = new FormControl(null);
	priorityTypes: FormArray<FormGroup<IMasterDataEnumTypeV2>> = new FormArray<FormGroup<IMasterDataEnumTypeV2>>([]);
	visitStatusAll: FormControl<boolean | null> = new FormControl(null);
	visitStatuses: FormArray<FormGroup<IMasterDataEnumType>> = new FormArray<FormGroup<IMasterDataEnumType>>([]);
	patientBilling: FormControl<number | null> = new FormControl(null);
	patientBillingCode: FormControl<string | null> = new FormControl<string | null>(null);
	billingStatusAll: FormControl<boolean | null> = new FormControl(null);
	billingStatuses: FormArray<FormGroup<IMasterDataEnumType>> = new FormArray<FormGroup<IMasterDataEnumType>>([]);

	orderDateType: FormControl<"Current Date" | "Date Range" | null> = new FormControl("Current Date");
	orderDateRange: FormControl<IDateRange | null> = new FormControl(null);
	orderDateExactDate: FormControl<string | null> = new FormControl(null);
	orderDateStartTime: FormControl<string | null> = new FormControl(null);
	orderDateEndTime: FormControl<string | null> = new FormControl(null);

	ageGroupAll: FormControl<boolean | null> = new FormControl(null);
	ageGroupFrom: FormControl<number | null> = new FormControl(null);
	ageGroupTo: FormControl<number | null> = new FormControl(null);

	report_type: FormControl<string | null> = new FormControl(null);

	orderSourcesId: FormControl<Array<number> | null> = new FormControl(null);
	orderSource: FormControl<Array<string> | null> = new FormControl(null);
	orderType: FormControl<Array<string> | null> = new FormControl(null);
	itemTypes: FormControl<Array<number> | null> = new FormControl(null);
	itemType: FormControl<Array<string> | null> = new FormControl(null);
	departmentUuid: FormControl<string | null> = new FormControl(null);
	stationUuid: FormControl<string | null> = new FormControl(null);

	orderStatusAll: FormControl<boolean | null> = new FormControl(null);
	orderStatusPending: FormControl<boolean | null> = new FormControl(null);
	orderStatusCancelled: FormControl<boolean | null> = new FormControl(null);
	orderStatusCompleted: FormControl<boolean | null> = new FormControl(null);

	orderItemStatusId: FormControl<Array<number> | null> = new FormControl(null);
	orderItemStatuses: FormControl<Array<string> | null> = new FormControl(null);
	orderItemStatus: FormControl<string | null> = new FormControl(null);
	reportSelectedLangs: FormControl<string | null> = new FormControl("en");

	orRequestStatusAll: FormControl<boolean | null> = new FormControl(null);
	orRequestStatusPending: FormControl<boolean | null> = new FormControl(null);
	orRequestStatusSchedule: FormControl<boolean | null> = new FormControl(null);
	orRequestStatusReSchedule: FormControl<boolean | null> = new FormControl(null);
	orRequestStatusCancelled: FormControl<boolean | null> = new FormControl(null);
	orRequestStatusCompleted: FormControl<boolean | null> = new FormControl(null);

	patientManagementTypeAll: FormControl<boolean | null> = new FormControl(null);
	patientManagementTypeConsult: FormControl<boolean | null> = new FormControl(null);
	patientManagementTypeTransfer: FormControl<boolean | null> = new FormControl(null);

	visitTypeAll: FormControl<boolean | null> = new FormControl(null);
	visitTypes: FormArray<FormGroup<IMasterDataEnumType>> = new FormArray<FormGroup<IMasterDataEnumType>>([]);
	requestdoctorUuid: FormControl<string | null> = new FormControl(null);
	orderRequestDateExactDate: FormControl<string | null> = new FormControl(getCurrentLocalDateTime());
}

export class MasterDataEnumTypeForm implements IMasterDataEnumType {
	metaData: FormControl<IMasterData | null> = new FormControl(null);
	checked: FormControl<boolean | null> = new FormControl(null);

	static mapFromViewModel(viewData: IMasterData) {
		const formData: IMasterDataEnumType = new MasterDataEnumTypeForm();

		formData.checked.setValue(false);
		formData.metaData.setValue(viewData);

		return formData;
	}
}

export class MasterDataEnumTypeFormV2 implements IMasterDataEnumTypeV2 {
	metaData: FormControl<AutoCompleteOption<any> | null> = new FormControl(null);
	checked: FormControl<boolean | null> = new FormControl(null);

	static mapFromViewModel(viewData: AutoCompleteOption<any>) {
		const formData: IMasterDataEnumTypeV2 = new MasterDataEnumTypeFormV2();

		formData.checked.setValue(false);
		formData.metaData.setValue(viewData);

		return formData;
	}
}
