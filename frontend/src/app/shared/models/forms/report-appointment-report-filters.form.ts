import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IDateRange } from "../interfaces/base/IBase";

export interface IReportAppointmentReportFilters {
	appointmentDateType: FormControl<"Current Date" | "Date Range" | null>;
	appointmentDateRange: FormControl<IDateRange | null>;
	appointmentExactDate: FormControl<string | null>;
	institutionUuid: FormControl<string | null>;
	departmentUuids: FormControl<Array<string> | null>;
	stationUuids: FormControl<Array<string> | null>;
	appointmentStatusAll: FormControl<boolean | null>;
	appointmentStatuses: FormArray<FormGroup<IMasterDataEnumTypeV2>>;
	visitDateType: FormControl<"Current Date" | "Date Range" | null>;
	visitDateRange: FormControl<IDateRange | null>;
	visitExactDate: FormControl<string | null>;
	reportSelectedLangs: FormControl<string | null>;
	doctorUuid: FormControl<string | null>;
	viewBy: FormControl<string | null>;
	itemTypeStatusAll: FormControl<boolean | null>;
	itemTypeStatuses: FormArray<FormGroup<IMasterDataEnumTypeV2>>;
	report_type: FormControl<string | null>;
}

export class ReportAppointmentReportFiltersForm implements IReportAppointmentReportFilters {
	appointmentDateType: FormControl<"Current Date" | "Date Range" | null> = new FormControl("Current Date");
	appointmentDateRange: FormControl<IDateRange | null> = new FormControl(null, Validators.required);
	appointmentExactDate: FormControl<string | null> = new FormControl(null, Validators.required);
	institutionUuid: FormControl<string | null> = new FormControl(null);
	departmentUuids: FormControl<Array<string> | null> = new FormControl(null);
	stationUuids: FormControl<Array<string> | null> = new FormControl(null);
	appointmentStatusAll: FormControl<boolean | null> = new FormControl(null);
	appointmentStatuses: FormArray<FormGroup<IMasterDataEnumTypeV2>> = new FormArray<FormGroup<IMasterDataEnumTypeV2>>(
		[]
	);
	visitDateType: FormControl<"Current Date" | "Date Range" | null> = new FormControl("Current Date");
	visitDateRange: FormControl<IDateRange | null> = new FormControl(null);
	visitExactDate: FormControl<string | null> = new FormControl(null);
	reportSelectedLangs: FormControl<string | null> = new FormControl(null);
	doctorUuid: FormControl<string | null> = new FormControl(null);
	viewBy: FormControl<string | null> = new FormControl(null);
	itemTypeStatusAll: FormControl<boolean | null> = new FormControl(null);
	itemTypeStatuses: FormArray<FormGroup<IMasterDataEnumTypeV2>> = new FormArray<FormGroup<IMasterDataEnumTypeV2>>([]);
	report_type: FormControl<string | null> = new FormControl(null);
}

export interface IMasterDataEnumTypeV2 {
	metaData: FormControl<AutoCompleteOption<any> | null>;
	checked: FormControl<boolean | null>;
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
