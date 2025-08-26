import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { NUMBER_WITHOUT_DECIMAL_REGEXP } from "@shared/constants/regexp";
import { digitLengthValidator, numberRangeValidator, oneDecimalValidator } from "@shared/validators/number-validators";

import {
	AddEventIpdsViewModal,
	OtherVitalInfosViewModal,
	VitalFluidIntakesViewModal,
	VitalFluidOutputsViewModal,
	VItalSignIpdViewModal,
	VitalSignViewModel
} from "../view/vital-sign.view";
import {
	addDurationWIthFormat,
	formatDate,
	formatLocalDate,
	formatLocalDateTime,
	getCurrentDateTime,
	getDateDiff,
	getDifferenceBetweenTwoDates,
	getLocalEndOfWeek,
	getLocalStartOfWeek,
	getStartOfWeek,
	isAfterSameDay,
	isBeforeSameDay,
	parseDate
} from "@shared/functions";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";

interface IVitalSignForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
	vital_sign_ipd_requests: FormArray<FormGroup<VitalSignIpdForm>> | null | VitalSignIpdFormModal[];
	event: FormArray<FormGroup<AddEventIpdsForm>> | null | AddEventIpdsFormModal[];
}

export class VitalSignForm implements IVitalSignForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
	vital_sign_ipd_requests = new FormArray<FormGroup<VitalSignIpdForm>>([]);
	event = new FormArray<FormGroup<AddEventIpdsForm>>([]);
}

export class VitalSignFormModel implements IVitalSignForm {
	id: number;
	is_active: number;
	vital_sign_ipd_requests: VitalSignIpdFormModal[];
	event: AddEventIpdsFormModal[];

	static mapFromViewModel(viewData: VitalSignViewModel): VitalSignFormModel {
		const formData = new VitalSignFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;
		formData.vital_sign_ipd_requests = viewData.vital_sign_ipds.map(item =>
			VitalSignIpdFormModal.mapFromViewModel(item)
		);
		formData.event = viewData.add_event_ipds.map(item => AddEventIpdsFormModal.mapFromViewModal(item));

		return formData;
	}
}

export interface IVitalSignIpdForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
	date: FormControl<string | null> | string | null;
	time: FormControl<string | null> | string | null;
	temp: FormControl<string | null> | string | null;
	pr: FormControl<number | string | null> | string | number | null;
	rr: FormControl<number | string | null> | string | number | null;
	sp_o2: FormControl<number | string | null> | string | number | null;
	systolic: FormControl<number | string | null> | string | number | null;
	diastolic: FormControl<number | string | null> | string | number | null;
	pain_scale: FormControl<number | string | null> | string | number | null;
	isDisabledData: FormControl<boolean | null> | boolean | null;
	updated_by_name: FormControl<string | null> | string | null;
}

export interface IVitalSignUrineIpdForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
	// time: FormControl<string | null> | string | null;
	// temp: FormControl<string | null> | string | null;
	urine: FormControl<string | null> | number | null;
	stool: FormControl<string | null> | number | null;
	diet: FormControl<string | null> | string | null;
	wt: FormControl<number | null> | number | null;
	ht: FormControl<number | null> | number | null;
	bmi: FormControl<number | null> | number | null;
	bsa: FormControl<number | null> | number | null;
}

export interface IVitalSignOutputIpdForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
	urine: FormControl<number | null> | number | null;
	emesis: FormControl<number | null> | number | null;
	drainage: FormControl<number | null> | number | null;
}

export interface IVitalSignIntakeIpdForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
	oral_fluid: FormControl<number | null> | number | null;
	feeding: FormControl<number | null> | number | null;
	parenteral: FormControl<number | null> | number | null;
}

export class VitalSignUrineIpdForm implements IVitalSignUrineIpdForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(null);
	// time = new FormControl<string | null>(null);
	// temp = new FormControl<string | null>(null);
	urine = new FormControl<string | null>(null);
	stool = new FormControl<string | null>(null);
	diet = new FormControl<string | null>(null);
	wt = new FormControl<number | null>(null);
	ht = new FormControl<number | null>(null);
	bmi = new FormControl<number | null>(null);
	bsa = new FormControl<number | null>(null);
	custom = new FormControl<string | null>(null);
}
export class VitalSignIpdForm implements IVitalSignIpdForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(null);
	date = new FormControl<string | null>(null);
	time = new FormControl<string | null>(null);
	temp = new FormControl<string | null>(null, [oneDecimalValidator()]);
	pr = new FormControl<number | string | null>(null, [Validators.pattern(NUMBER_WITHOUT_DECIMAL_REGEXP)]);
	rr = new FormControl<number | string | null>(null, [
		digitLengthValidator(0, 3),
		Validators.pattern(NUMBER_WITHOUT_DECIMAL_REGEXP)
	]);
	sp_o2 = new FormControl<number | string | null>(null, [
		numberRangeValidator(0.0, 100.0),
    oneDecimalValidator()
	]);
	systolic = new FormControl<number | string | null>(null, [   
    oneDecimalValidator()
  ]);
	diastolic = new FormControl<number | string | null>(null, [  
    oneDecimalValidator()]);
	pain_scale = new FormControl<number | string | null>(null, [numberRangeValidator(0, 10)]);
	isDisabledData = new FormControl<boolean | null>(null);
	updated_by_name = new FormControl<string | null>(null);
}

export class VitalSignOutputIpdForm implements IVitalSignOutputIpdForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(null);
	urine = new FormControl<number | null>(null);
	emesis = new FormControl<number | null>(null);
	drainage = new FormControl<number | null>(null);
	output1 = new FormControl<number | null>(null);
	output2 = new FormControl<number | null>(null);
}

export class VitalSignIntakeIpdForm implements IVitalSignIntakeIpdForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(null);
	oral_fluid = new FormControl<number | null>(null);
	feeding = new FormControl<number | null>(null);
	parenteral = new FormControl<number | null>(null);
	intake1 = new FormControl<number | null>(null);
	intake2 = new FormControl<number | null>(null);
}
export class VitalSignIpdFormModal implements IVitalSignIpdForm {
	id: number;
	is_active: number;
	date: string;
	time: string;
	temp: string | null;
	pr: number | string | null;
	rr: number | string | null;
	sp_o2: number | string | null;
	systolic: number | string | null;
	diastolic: number | string | null;
	pain_scale: number | string | null;
	isDisabledData: boolean;
	updated_by_name: string;

	static mapFromViewModel(viewData: VItalSignIpdViewModal): VitalSignIpdFormModal {
		const formData = new VitalSignIpdFormModal();
		formData.id = viewData.id;
		formData.is_active = viewData.is_active;
		formData.date = viewData.date;
		formData.time = viewData.time;
		formData.temp = viewData.temp;
		formData.pr = viewData.pr !== "0" ? viewData.pr : null;
		formData.rr = viewData.rr !== "0" ? viewData.rr : null;
		formData.sp_o2 = viewData.sp_o2 !== "0" ? viewData.sp_o2 : null;
		formData.systolic = viewData.systolic !== "0" ? viewData.systolic : null;
		formData.diastolic = viewData.diastolic !== "0" ? viewData.diastolic : null;
		formData.pain_scale = viewData.pain_scale;
		formData.isDisabledData = viewData.isDisabledData;
		formData.updated_by_name = viewData?.updated_by_name ?? "N/A";
		return formData;
	}
}

export interface IAddEventIpdsForm {
	id: FormControl<number | null> | number | null;
	event_id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
	event_id_name: FormControl<string | null> | string | null;
	date: FormControl<string | null> | string | null;
	time: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	isDisabledData: FormControl<boolean | null> | boolean | null;
	updated_by: FormControl<string | null> | string | null;
}

export class AddEventIpdsForm implements IAddEventIpdsForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(null);
	event_id = new FormControl<number | null>(null);
	event_id_name = new FormControl<string | null>(null);
	date = new FormControl<string | null>(null);
	time = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	isDisabledData = new FormControl<boolean | null>(null);
	updated_by = new FormControl<string | null>(null);
}

export class AddEventIpdsFormModal implements IAddEventIpdsForm {
	id: number;
	is_active: number;
	date: string;
	event_id: number;
	time: string;
	note: string;
	event_id_name: string;
	isDisabledData: boolean;
	updated_by: string;

	static mapFromViewModal(viewData: AddEventIpdsViewModal): AddEventIpdsFormModal {
		const formData = new AddEventIpdsFormModal();
		formData.id = viewData.id;
		formData.event_id = viewData.event?.id;
		formData.is_active = viewData.is_active;
		formData.date = viewData.date;
		formData.time = viewData.time;
		formData.note = viewData.note;
		formData.event_id_name = viewData.event?.name;
		formData.updated_by = viewData.updated_by_name ?? "N/A";
		return formData;
	}
}

export interface IVitalSignIpdFormattedForm {
	date: FormControl<string | null> | string | null;
	vital_sign_ipd_requests: FormArray<FormGroup<VitalSignIpdForm>> | null | VitalSignIpdFormModal[];
	event: FormArray<FormGroup<AddEventIpdsForm>> | null | AddEventIpdsFormModal[];
}

export interface IVitalSignUrineIpdFormattedForm {
	vital_sign_ipd_requests: FormArray<FormGroup<VitalSignUrineIpdForm>> | null | IVitalSignUrineIpdForm[];
}

export interface IVitalSignOutputIpdFormattedForm {
	date: FormControl<string | null> | string | null;
	vital_sign_ipd_requests: FormArray<FormGroup<VitalSignOutputIpdForm>> | null | IVitalSignOutputIpdForm[];
}

export interface IVitalSignIntakeIpdFormattedForm {
	date: FormControl<string | null> | string | null;
	vital_sign_ipd_requests: FormArray<FormGroup<VitalSignIntakeIpdForm>> | null | IVitalSignIntakeIpdForm[];
}

export class VitalSignIpdFormattedForm implements IVitalSignIpdFormattedForm {
	date = new FormControl<string | null>(null);
	vital_sign_ipd_requests = new FormArray<FormGroup<VitalSignIpdForm>>([]);
	event = new FormArray<FormGroup<AddEventIpdsForm>>([]);
}

export class VitalSignUrineIpdFormattedForm implements IVitalSignUrineIpdFormattedForm {
	date = new FormControl<string | null>(null);
	vital_sign_ipd_requests = new FormArray<FormGroup<VitalSignUrineIpdForm>>([]);

	static mapFromViewModel(viewData: OtherVitalInfosViewModal, date: string, appointmentStartDate: string) {
		const formData: VitalSignUrineIpdFormattedForm = new VitalSignUrineIpdFormattedForm();

		formData.date.setValue(date);

		for (let i = 0; i < 2; i++) {
			formData.vital_sign_ipd_requests.push(
				new FormGroup<VitalSignUrineIpdForm>({
					id: new FormControl<number | null>(viewData.id),
					is_active: new FormControl<number | null>(viewData.is_active),
					urine: new FormControl<string | null>(i === 0 ? viewData.urine_one : viewData.urine_two),
					stool: new FormControl<string | null>(i === 0 ? viewData.stool_one : viewData.stool_two),
					diet: new FormControl<string | null>(i === 0 ? viewData.diet : null),
					wt: new FormControl<number | null>(i === 0 ? viewData.weight_one : viewData.weight_two),
					ht: new FormControl<number | null>(i === 0 ? viewData.height_one : viewData.height_two),
					bmi: new FormControl<number | null>(null),
					bsa: new FormControl<number | null>(null),
					custom: new FormControl<string | null>(i === 0 ? viewData.others_value_one : viewData.others_value_two)
				})
			);

			const currentDateTime = formatLocalDate(getCurrentDateTime(), DAYJS_DATE_FORMAT);
			if (isBeforeSameDay(date, appointmentStartDate) || isAfterSameDay(date, currentDateTime)) {
				formData.vital_sign_ipd_requests.controls.at(i)!.disable();
			}
		}

		return formData;
	}
}

export class VitalSignOutputIpdFormattedForm implements IVitalSignOutputIpdFormattedForm {
	date = new FormControl<string | null>(null);
	vital_sign_ipd_requests = new FormArray<FormGroup<VitalSignOutputIpdForm>>([]);

	static mapFromViewModel(viewData: VitalFluidOutputsViewModal, date: string, appointmentStartDate: string) {
		const formData: VitalSignOutputIpdFormattedForm = new VitalSignOutputIpdFormattedForm();

		formData.date.setValue(date);

		for (let i = 0; i < 3; i++) {
			formData.vital_sign_ipd_requests.push(
				new FormGroup<VitalSignOutputIpdForm>({
					id: new FormControl<number | null>(viewData.id),
					is_active: new FormControl<number | null>(viewData.is_active),
					urine: new FormControl<number | null>(
						i === 0 ? viewData.urine_one : i === 1 ? viewData.urine_two : viewData.urine_three
					),
					emesis: new FormControl<number | null>(
						i === 0 ? viewData.emesis_one : i === 1 ? viewData.emesis_two : viewData.emesis_three
					),
					drainage: new FormControl<number | null>(
						i === 0 ? viewData.drainage_one : i === 1 ? viewData.drainage_two : viewData.drainage_three
					),
					output1: new FormControl<number | null>(
						i === 0
							? viewData.others_field_one_value_one
							: i === 1
							? viewData.others_field_one_value_two
							: viewData.others_field_one_value_three
					),
					output2: new FormControl<number | null>(
						i === 0
							? viewData.others_field_two_value_one
							: i === 1
							? viewData.others_field_two_value_two
							: viewData.others_field_two_value_three
					)
				})
			);

			const currentDateTime = formatLocalDate(getCurrentDateTime(), DAYJS_DATE_FORMAT);
			if (isBeforeSameDay(date, appointmentStartDate) || isAfterSameDay(date, currentDateTime)) {
				formData.vital_sign_ipd_requests.controls.at(i)!.disable();
			}
		}

		return formData;
	}
}
export class VitalSignIntakeIpdFormattedForm implements IVitalSignIntakeIpdFormattedForm {
	date = new FormControl<string | null>(null);
	vital_sign_ipd_requests = new FormArray<FormGroup<VitalSignIntakeIpdForm>>([]);

	static mapFromViewModel(viewData: VitalFluidIntakesViewModal, date: string, appointmentStartDate: string) {
		const formData: VitalSignIntakeIpdFormattedForm = new VitalSignIntakeIpdFormattedForm();

		formData.date.setValue(date);

		for (let i = 0; i < 3; i++) {
			formData.vital_sign_ipd_requests.push(
				new FormGroup<VitalSignIntakeIpdForm>({
					id: new FormControl<number | null>(viewData.id),
					is_active: new FormControl<number | null>(viewData.is_active),
					oral_fluid: new FormControl<number | null>(
						i === 0 ? viewData.oral_fluid_one : i === 1 ? viewData.oral_fluid_two : viewData.oral_fluid_three
					),
					feeding: new FormControl<number | null>(
						i === 0 ? viewData.feeding_one : i === 1 ? viewData.feeding_two : viewData.feeding_three
					),
					parenteral: new FormControl<number | null>(
						i === 0 ? viewData.parenteral_one : i === 1 ? viewData.parenteral_two : viewData.parenteral_three
					),
					intake1: new FormControl<number | null>(
						i === 0
							? viewData.others_field_one_value_one
							: i === 1
							? viewData.others_field_one_value_two
							: viewData.others_field_one_value_three
					),
					intake2: new FormControl<number | null>(
						i === 0
							? viewData.others_field_two_value_one
							: i === 1
							? viewData.others_field_two_value_two
							: viewData.others_field_two_value_three
					)
				})
			);

			const currentDateTime = formatLocalDate(getCurrentDateTime(), DAYJS_DATE_FORMAT);
			if (isBeforeSameDay(date, appointmentStartDate) || isAfterSameDay(date, currentDateTime)) {
				formData.vital_sign_ipd_requests.controls.at(i)!.disable();
			}
		}

		return formData;
	}
}
export class VitalSignIpdFormattedFormModel implements IVitalSignIpdFormattedForm {
	date: string;
	vital_sign_ipd_requests: VitalSignIpdFormModal[];
	event: AddEventIpdsFormModal[];

	static mapFromViewModal(viewData: VItalSignIpdViewModal[]): VitalSignIpdFormattedFormModel {
		const formData = new VitalSignIpdFormattedFormModel();
		formData.date = viewData[0].date;
		formData.vital_sign_ipd_requests = viewData.map(item => VitalSignIpdFormModal.mapFromViewModel(item));

		return formData;
	}
}

export interface IVitalSignIpdFormattedFormArray {
	item: FormArray<FormGroup<VitalSignIpdFormattedForm>> | null | VitalSignIpdFormattedFormModel[];
}

export interface IVitalSignUrineIpdFormattedFormArray {
	customFieldName: FormControl<string | null>;
	item: FormArray<FormGroup<VitalSignUrineIpdFormattedForm>> | null | VitalSignIpdFormattedFormModel[];
}

export interface IVitalSignOutputIpdFormattedFormArray {
	customFieldName1: FormControl<string | null>;
	customFieldName2: FormControl<string | null>;
	item: FormArray<FormGroup<VitalSignOutputIpdFormattedForm>> | null | VitalSignIpdFormattedFormModel[];
}

export interface IVitalSignIntakeIpdFormattedFormArray {
	customFieldName1: FormControl<string | null>;
	customFieldName2: FormControl<string | null>;
	item: FormArray<FormGroup<VitalSignIntakeIpdFormattedForm>> | null | VitalSignIpdFormattedFormModel[];
}

export class VitalSignIpdFormattedFormArray implements IVitalSignIpdFormattedFormArray {
	item = new FormArray<FormGroup<VitalSignIpdFormattedForm>>([]);
}

export class VitalSignUrineIpdFormattedFormArray implements IVitalSignUrineIpdFormattedFormArray {
	customFieldName = new FormControl<string | null>(null);
	item = new FormArray<FormGroup<VitalSignUrineIpdFormattedForm>>([]);

	static mapFromViewModal(
		viewData: VitalSignViewModel,
		appointmentStartDate: string
	): VitalSignUrineIpdFormattedFormArray {
		const formData = new VitalSignUrineIpdFormattedFormArray();
		const startOfWeekOfAppointmentDate = formatDate(
			getLocalStartOfWeek(parseDate(appointmentStartDate, DAYJS_DATE_FORMAT)),
			DAYJS_DATE_FORMAT
		);
		const currentEndOfWeek = formatDate(getLocalEndOfWeek(getCurrentDateTime()), DAYJS_DATE_FORMAT);
		const dateDiffFromAppointmentDateToCurrentDate = getDifferenceBetweenTwoDates(
			currentEndOfWeek,
			startOfWeekOfAppointmentDate,
			"day"
		);

		formData.customFieldName.setValue(viewData.other_vital_infos.at(-1)?.others_field_name ?? null);

		for (let i = 0; i < dateDiffFromAppointmentDateToCurrentDate + 1; i++) {
			const date = formatLocalDateTime(
				addDurationWIthFormat(parseDate(startOfWeekOfAppointmentDate, DAYJS_DATE_FORMAT), i, "day"),
				DAYJS_DATE_FORMAT
			);
			const matchedDate = viewData.other_vital_infos.find(element => element.date === date);
			const formGroup: FormGroup<VitalSignUrineIpdFormattedForm> = new FormGroup(
				VitalSignUrineIpdFormattedForm.mapFromViewModel(matchedDate ?? ({} as any), date, appointmentStartDate)
			);
			formData.item.push(formGroup);
		}

		return formData;
	}
}

export class VitalSignOutputIpdFormattedFormArray implements IVitalSignOutputIpdFormattedFormArray {
	customFieldName1 = new FormControl<string | null>(null);
	customFieldName2 = new FormControl<string | null>(null);
	item = new FormArray<FormGroup<VitalSignOutputIpdFormattedForm>>([]);

	static mapFromViewModal(
		viewData: VitalSignViewModel,
		appointmentStartDate: string
	): VitalSignOutputIpdFormattedFormArray {
		const formData = new VitalSignOutputIpdFormattedFormArray();
		const startOfWeekOfAppointmentDate = formatDate(
			getLocalStartOfWeek(parseDate(appointmentStartDate, DAYJS_DATE_FORMAT)),
			DAYJS_DATE_FORMAT
		);
		const currentEndOfWeek = formatDate(getLocalEndOfWeek(getCurrentDateTime()), DAYJS_DATE_FORMAT);
		const dateDiffFromAppointmentDateToCurrentDate = getDifferenceBetweenTwoDates(
			currentEndOfWeek,
			startOfWeekOfAppointmentDate,
			"day"
		);

		formData.customFieldName1.setValue(viewData.vital_fluid_outputs.at(-1)?.others_field_name_one ?? null);
		formData.customFieldName2.setValue(viewData.vital_fluid_outputs.at(-1)?.others_field_name_two ?? null);

		for (let i = 0; i < dateDiffFromAppointmentDateToCurrentDate + 1; i++) {
			const date = formatLocalDateTime(
				addDurationWIthFormat(parseDate(startOfWeekOfAppointmentDate, DAYJS_DATE_FORMAT), i, "day"),
				DAYJS_DATE_FORMAT
			);
			const matchedDate = viewData.vital_fluid_outputs.find(element => element.date === date);
			const formGroup: FormGroup<VitalSignOutputIpdFormattedForm> = new FormGroup(
				VitalSignOutputIpdFormattedForm.mapFromViewModel(matchedDate ?? ({} as any), date, appointmentStartDate)
			);
			formData.item.push(formGroup);
		}

		return formData;
	}
}

export class VitalSignIntakeIpdFormattedFormArray implements IVitalSignIntakeIpdFormattedFormArray {
	customFieldName1 = new FormControl<string | null>(null);
	customFieldName2 = new FormControl<string | null>(null);
	item = new FormArray<FormGroup<VitalSignIntakeIpdFormattedForm>>([]);

	static mapFromViewModal(
		viewData: VitalSignViewModel,
		appointmentStartDate: string
	): VitalSignIntakeIpdFormattedFormArray {
		const formData = new VitalSignIntakeIpdFormattedFormArray();
    const startOfWeekOfAppointmentDate = formatDate(
			getLocalStartOfWeek(parseDate(appointmentStartDate, DAYJS_DATE_FORMAT)),
			DAYJS_DATE_FORMAT
		);
		const currentEndOfWeek = formatDate(getLocalEndOfWeek(getCurrentDateTime()), DAYJS_DATE_FORMAT);
		const dateDiffFromAppointmentDateToCurrentDate = getDifferenceBetweenTwoDates(
			currentEndOfWeek,
			startOfWeekOfAppointmentDate,
			"day"
		);

		formData.customFieldName1.setValue(viewData.vital_fluid_intakes.at(-1)?.others_field_name_one ?? null);
		formData.customFieldName2.setValue(viewData.vital_fluid_intakes.at(-1)?.others_field_name_two ?? null);

		for (let i = 0; i < dateDiffFromAppointmentDateToCurrentDate + 1; i++) {
			const date = formatLocalDateTime(
				addDurationWIthFormat(parseDate(startOfWeekOfAppointmentDate, DAYJS_DATE_FORMAT), i, "day"),
				DAYJS_DATE_FORMAT
			);
			const matchedDate = viewData.vital_fluid_intakes.find(element => element.date === date);
			const formGroup: FormGroup<VitalSignIntakeIpdFormattedForm> = new FormGroup(
				VitalSignIntakeIpdFormattedForm.mapFromViewModel(matchedDate ?? ({} as any), date, appointmentStartDate)
			);
			formData.item.push(formGroup);
		}

		return formData;
	}
}

export class VitalSignIpdFormattedFormArrayModal implements IVitalSignIpdFormattedFormArray {
	item: VitalSignIpdFormattedFormModel[];

	static mapFromViewModal(viewData: VitalSignIpdFormattedFormModel[]): VitalSignIpdFormattedFormArrayModal {
		const formData = new VitalSignIpdFormattedFormArrayModal();
		formData.item = viewData.map(item => item);
		return formData;
	}
}
