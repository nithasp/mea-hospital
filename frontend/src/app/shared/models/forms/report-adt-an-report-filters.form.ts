import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IDateRange } from "../interfaces/base/IBase";
import { IMasterData } from "../interfaces/base/IMasterData";

export interface IReportAdtANReportFilters {
	appointmentDateType: FormControl<"Current Date" | "Date Range" | null>;
	appointmentDateRange: FormControl<IDateRange | null>;
	appointmentExactDate: FormControl<string | null>;
	institutionUuid: FormControl<string | null>;
	departmentUuids: FormControl<Array<string> | null>;
	stationUuids: FormControl<Array<string> | null>;
	wardIds: FormControl<Array<number> | null>;
	wardsStatusAll: FormControl<boolean | null>;
	wardsStatuses: FormArray<FormGroup<IMasterDataEnumTypeV2>>;

	patientBilling: FormControl<number | null>;
	patientBillingCode: FormControl<string | null>;
	billingStatusAll: FormControl<boolean | null>;
	billingStatuses: FormArray<FormGroup<IMasterDataEnumType>>;
	payorPlan: FormControl<number | null>;
	payorPlanName: FormControl<string | null>;
	paymentTypeAll: FormControl<boolean | null>;
	paymentTypes: FormArray<FormGroup<IMasterDataEnumType>>;
	doctorUuid: FormControl<string | null>;
	doctorUuids: FormControl<Array<string> | null>;

	occupancyStatusAll: FormControl<boolean | null>;
	occupancyStatuses: FormArray<FormGroup<IMasterDataEnumTypeV2>>;
	bedStatusAll: FormControl<boolean | null>;
	bedStatuses: FormArray<FormGroup<IMasterDataEnumTypeV2>>;

	visitOrAdmitDateType: FormControl<"Current Date" | "Date Range" | null>;
	visitOrAdmitDateRange: FormControl<IDateRange | null>;
	visitOrAdmitExactDate: FormControl<string | null>;
	visitOrAdmitStartTime: FormControl<string | null>;
	visitOrAdmitEndTime: FormControl<string | null>;

	patientTypeAll: FormControl<boolean | null>;
	patientTypeNew: FormControl<boolean | null>;
	patientTypeOld: FormControl<boolean | null>;

	ageGroupAll: FormControl<boolean | null>;
	ageGroupFrom: FormControl<number | null>;
	ageGroupTo: FormControl<number | null>;

	admitRequestStatuses: FormArray<FormGroup<IMasterDataEnumTypeV2>>;
	reportSelectedLangs: FormControl<string | null>;

	dischargeType: FormControl<number | null>;
	dischargeStatus: FormControl<number | null>;
	patientStatusOnDischarge: FormControl<Array<string> | null>;

	admittedInstitutionUuid: FormControl<string | null>;
	admittedDepartmentUuids: FormControl<Array<string> | null>;
	admittedDoctorUuid: FormControl<string | null>;

	admissionTypeStatusAll: FormControl<boolean | null>;
	admissionTypeStatuses: FormArray<FormGroup<IMasterDataEnumTypeV2>>;
	roomTypeIds: FormControl<Array<number> | null>;
	genderTypes: FormArray<FormGroup<IMasterDataEnumType>>;

	bedTransferRequestStatus: FormControl<boolean | null>;
}

export class ReportAdtANReportFiltersForm implements IReportAdtANReportFilters {
	appointmentDateType: FormControl<"Current Date" | "Date Range" | null> = new FormControl("Current Date");
	appointmentDateRange: FormControl<IDateRange | null> = new FormControl(null);
	appointmentExactDate: FormControl<string | null> = new FormControl(null);
	institutionUuid: FormControl<string | null> = new FormControl(null);
	departmentUuids: FormControl<Array<string> | null> = new FormControl(null);
	stationUuids: FormControl<Array<string> | null> = new FormControl(null);
	wardIds: FormControl<Array<number> | null> = new FormControl(null);
	wardsStatusAll: FormControl<boolean | null> = new FormControl(null);
	wardsStatuses: FormArray<FormGroup<IMasterDataEnumTypeV2>> = new FormArray<FormGroup<IMasterDataEnumTypeV2>>([]);

	patientBilling: FormControl<number | null> = new FormControl(null);
	patientBillingCode: FormControl<string | null> = new FormControl<string | null>(null);
	billingStatusAll: FormControl<boolean | null> = new FormControl(null);
	billingStatuses: FormArray<FormGroup<IMasterDataEnumType>> = new FormArray<FormGroup<IMasterDataEnumType>>([]);
	payorPlan: FormControl<number | null> = new FormControl(null);
	payorPlanName: FormControl<string | null> = new FormControl(null);

	paymentTypeAll: FormControl<boolean | null> = new FormControl(null);
	paymentTypes: FormArray<FormGroup<IMasterDataEnumType>> = new FormArray<FormGroup<IMasterDataEnumType>>([]);
	doctorUuid: FormControl<string | null> = new FormControl(null);
	doctorUuids: FormControl<Array<string> | null> = new FormControl(null);

	occupancyStatusAll: FormControl<boolean | null> = new FormControl(null);
	occupancyStatuses: FormArray<FormGroup<IMasterDataEnumTypeV2>> = new FormArray<FormGroup<IMasterDataEnumTypeV2>>([]);
	bedStatusAll: FormControl<boolean | null> = new FormControl(null);
	bedStatuses: FormArray<FormGroup<IMasterDataEnumTypeV2>> = new FormArray<FormGroup<IMasterDataEnumTypeV2>>([]);

	visitOrAdmitDateType: FormControl<"Current Date" | "Date Range" | null> = new FormControl("Current Date");
	visitOrAdmitDateRange: FormControl<IDateRange | null> = new FormControl(null, Validators.required);
	visitOrAdmitExactDate: FormControl<string | null> = new FormControl(null, Validators.required);
	visitOrAdmitStartTime: FormControl<string | null> = new FormControl(null);
	visitOrAdmitEndTime: FormControl<string | null> = new FormControl(null);

	patientTypeAll: FormControl<boolean | null> = new FormControl(null);
	patientTypeNew: FormControl<boolean | null> = new FormControl(null);
	patientTypeOld: FormControl<boolean | null> = new FormControl(null);

	ageGroupAll: FormControl<boolean | null> = new FormControl(null);
	ageGroupFrom: FormControl<number | null> = new FormControl(null);
	ageGroupTo: FormControl<number | null> = new FormControl(null);

	admitRequestStatuses: FormArray<FormGroup<IMasterDataEnumTypeV2>> = new FormArray<FormGroup<IMasterDataEnumTypeV2>>(
		[]
	);

	reportSelectedLangs: FormControl<string | null> = new FormControl(null);
	dischargeType: FormControl<number | null> = new FormControl(null);
	dischargeStatus: FormControl<number | null> = new FormControl(null);
	patientStatusOnDischarge: FormControl<Array<string> | null> = new FormControl(null);

	admittedInstitutionUuid: FormControl<string | null> = new FormControl(null);
	admittedDepartmentUuids: FormControl<Array<string> | null> = new FormControl(null);
	admittedDoctorUuid: FormControl<string | null> = new FormControl(null);

	admissionTypeStatusAll: FormControl<boolean | null> = new FormControl(null);
	admissionTypeStatuses: FormArray<FormGroup<IMasterDataEnumTypeV2>> = new FormArray<FormGroup<IMasterDataEnumTypeV2>>(
		[]
	);
	roomTypeIds: FormControl<Array<number> | null> = new FormControl(null);
	genderTypes: FormArray<FormGroup<IMasterDataEnumType>> = new FormArray<FormGroup<IMasterDataEnumType>>([]);
	bedTransferRequestStatus: FormControl<boolean | null> = new FormControl(null);
}

export interface IMasterDataEnumType {
	metaData: FormControl<IMasterData | null>;
	checked: FormControl<boolean | null>;
}

export interface IMasterDataEnumTypeV2 {
	metaData: FormControl<AutoCompleteOption<string> | null>;
	checked: FormControl<boolean | null>;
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
	metaData: FormControl<AutoCompleteOption<string> | null> = new FormControl(null);
	checked: FormControl<boolean | null> = new FormControl(null);

	static mapFromViewModel(viewData: AutoCompleteOption<string>) {
		const formData: IMasterDataEnumTypeV2 = new MasterDataEnumTypeFormV2();

		formData.checked.setValue(false);
		formData.metaData.setValue(viewData);

		return formData;
	}
}
