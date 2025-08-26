import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { formatDate, getCurrentLocalDateTime } from "@shared/functions/date.functions";
import { arrayLengthValidator } from "@shared/validators/arraylength-validators";
import { IMultiLevelCheckboxOutput } from "@ui/controls/multilevel-checkbox/model/IMultiLevelCheckbox";
import { MultiLevelCheckboxFormArray } from "@ui/controls/multilevel-checkbox/model/multi-level-checkbox.form";

import { IToothAndArea } from "../interfaces/http/IDentalTreatment";
import { DentalTreatmentViewModel } from "../view/dental-treatment.view";
import { TimerEnumStatus } from "@shared/components/wrapper/timer/TimeStatusEnum";

interface IDentalTreatmentFormArray {
	dental_items: FormArray<FormGroup<DentalTreatmentForm>> | DentalTreatmentFormModel[] | null;
	favorite_name: FormControl<string | null> | string | null;
	dental_treatment_list: FormArray<FormGroup<DentalFavoritesTreatmentForm>> | DentalTreatmentFormModel[] | null;
}

interface IDentalFavoritesTreatmentFormArray {
	favorite_name: FormControl<string | null> | string | null;
	dental_treatment_list: FormArray<FormGroup<DentalFavoritesTreatmentForm>> | DentalTreatmentFormModel[] | null;
	favorite_id: FormControl<number | null> | number | null;
}

export class DentalTreatmentFormArray implements IDentalTreatmentFormArray {
	dental_items = new FormArray<FormGroup<DentalTreatmentForm>>([]);
	favorite_name = new FormControl<string | null>(null, { validators: [Validators.required] });
	dental_treatment_list = new FormArray<FormGroup<DentalFavoritesTreatmentForm>>([]);
}

export class DentalFavoritesTreatmentFormArray implements IDentalFavoritesTreatmentFormArray {
	favorite_name = new FormControl<string | null>(null, { validators: [Validators.required] });
	dental_treatment_list = new FormArray<FormGroup<DentalFavoritesTreatmentForm>>([]);
	favorite_id = new FormControl<number | null>(null);
}

export class DentalTreatmentFormArrayFromModal {
	favorite_name: string;
	favorite_id: number;
	dental_treatment_list: DentalTreatmentFormModel[];
}

interface IDentalTreatmentForm {
	id: FormControl<number | null> | number | null;
	service_id: FormControl<number | null> | number | null;
	service_name: FormControl<string | null> | string | null;
	service_name_local: FormControl<string | null> | string | null;
	service_diagnosis: FormControl<string[] | null> | string[] | null;
	quantity: FormControl<number | null> | number | null;
	tooth_and_areas: FormGroup<MultiLevelCheckboxFormArray> | IMultiLevelCheckboxOutput | null;
	tooth_area_label: FormControl<string[] | null> | string[] | null;
	status_id: FormControl<number | null> | number | null;
	status_name: FormControl<string | null> | string | null;
	visit_start_date: FormControl<string | null> | string | null;
	service_start_date: FormControl<string | null> | string | null;
	start_time: FormControl<string | null> | string | null;
	end_time: FormControl<string | null> | string | null;
	duration: FormControl<string | null> | string | null;
	doctor_id: FormControl<number | null> | number | null;
	doctor_uuid: FormControl<string | null> | string | null;
	doctor_name: FormControl<string | null> | string | null;
	doctor_organization_id: FormControl<string | null> | string | null;
	billing_status_id: FormControl<number | null> | number | null;
	price: FormControl<number | null> | number | null;
	service_item_price: FormControl<number | null> | number | null;
	note: FormControl<string | null> | string | null;
	patient_id: FormControl<number | null> | number | null;
	patient_uuid: FormControl<string | null> | string | null;
	patient_name: FormControl<string | null> | string | null;
	visit_id: FormControl<number | null> | number | null;
	visit_uuid: FormControl<string | null> | string | null;
	department_id: FormControl<number | null> | number | null;
	department_uuid: FormControl<string | null> | string | null;
	hospital_uuid: FormControl<string | null> | string | null;
	patient_type: FormControl<number | null> | number | null;
	timer_status: FormControl<string | null> | string | null;
}

export class DentalTreatmentForm implements IDentalTreatmentForm {
	id = new FormControl<number | null>(null);
	service_id = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
	service_name = new FormControl<string | null>(null);
	service_name_local = new FormControl<string | null>(null);
	service_diagnosis = new FormControl<string[] | null>([]);
	quantity = new FormControl<number | null>(1);
	tooth_and_areas = new FormGroup<MultiLevelCheckboxFormArray>(new MultiLevelCheckboxFormArray());
	tooth_area_label = new FormControl<string[] | null>(null);
	status_id = new FormControl<number | null>(null);
	status_name = new FormControl<string | null>(null);
	visit_start_date = new FormControl<string | null>(null);
	service_start_date = new FormControl<string | null>(formatDate(getCurrentLocalDateTime(), "DD-MM-YYYY"));
	start_time = new FormControl<string | null>(null);
	end_time = new FormControl<string | null>("00:00");
	duration = new FormControl<string | null>(null);
	doctor_id = new FormControl<number | null>(null);
	doctor_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	doctor_name = new FormControl<string | null>(null);
	doctor_organization_id = new FormControl<string | null>(null);
	assigned_to_id = new FormControl<string | null>(null);
	assigned_to_name = new FormControl<string | null>(null);
	billing_status_id = new FormControl<number | null>(null);
	price = new FormControl<number | null>(0);
	service_item_price = new FormControl<number | null>(0);
	note = new FormControl<string | null>(null);
	patient_id = new FormControl<number | null>(null);
	patient_uuid = new FormControl<string | null>(null);
	patient_name = new FormControl<string | null>(null);
	visit_id = new FormControl<number | null>(null);
	visit_uuid = new FormControl<string | null>(null);
	department_id = new FormControl<number | null>(null);
	department_uuid = new FormControl<string | null>(null);
	hospital_uuid = new FormControl<string | null>(null);
	patient_type = new FormControl<number | null>(null);
  timer_status = new FormControl<string | null>(TimerEnumStatus.START);
}

export class DentalFavoritesTreatmentForm implements IDentalTreatmentForm {
	id = new FormControl<number | null>(null);
	service_id = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
	service_name = new FormControl<string | null>(null);
	service_name_local = new FormControl<string | null>(null);
	service_diagnosis = new FormControl<string[] | null>([]);
	quantity = new FormControl<number | null>(1);
	tooth_and_areas = new FormGroup<MultiLevelCheckboxFormArray>(new MultiLevelCheckboxFormArray());
  tooth_area_label = new FormControl<string[] | null>(null);
	status_id = new FormControl<number | null>(null);
	status_name = new FormControl<string | null>(null);
	service_start_date = new FormControl<string | null>(formatDate(getCurrentLocalDateTime(), "DD-MM-YYYY"));
	visit_start_date = new FormControl<string | null>(formatDate(getCurrentLocalDateTime(), "DD-MM-YYYY"));
	start_time = new FormControl<string | null>(null);
	end_time = new FormControl<string | null>(null);
	duration = new FormControl<string | null>(null);
	patient_id = new FormControl<number | null>(null);
	doctor_id = new FormControl<number | null>(null);
	doctor_uuid = new FormControl<string | null>(null);
	doctor_name = new FormControl<string | null>(null);
	doctor_organization_id = new FormControl<string | null>(null);
	assigned_to_id = new FormControl<string | null>(null);
	assigned_to_name = new FormControl<string | null>(null);
	billing_status_id = new FormControl<number | null>(null);
	price = new FormControl<number | null>(0);
	service_item_price = new FormControl<number | null>(0);
	note = new FormControl<string | null>(null);
	patient_uuid = new FormControl<string | null>(null);
	patient_name = new FormControl<string | null>(null);
	visit_id = new FormControl<number | null>(null);
	visit_uuid = new FormControl<string | null>(null);
	department_id = new FormControl<number | null>(null);
	department_uuid = new FormControl<string | null>(null);
	hospital_uuid = new FormControl<string | null>(null);
	patient_type = new FormControl<number | null>(null);
	timer_status = new FormControl<string | null>(TimerEnumStatus.START);
}

export class DentalTreatmentFormModel {
	id: number | null;
	service_id: number;
	service_name: string;
	service_diagnosis: string[];
	service_name_local: string;
	quantity: number;
	tooth_and_areas: {
		selected_items: IMultiLevelCheckboxOutput[];
	};
	tooth_area_label: string[];
	status_id: number;
	status_name: string;
	visit_start_date: string;
	service_start_date: string;
	start_time: string;
	end_time: string;
	duration: string;
	doctor_id: number;
	doctor_uuid: string;
	doctor_name: string;
	doctor_organization_id: string;
	assigned_to_id: string;
	assigned_to_name: string;
	billing_status_id: number;
	price: number;
	service_item_price: number;
	note: string;
	patient_id: number;
	patient_uuid: string;
	patient_name: string;
	visit_id: number;
	visit_uuid: string;
	department_id: number;
	department_uuid: string;
	hospital_uuid: string;
	patient_type: number;
	timer_status: string;

	static mapFromViewModel(viewData: DentalTreatmentViewModel): DentalTreatmentFormModel {
		const formData = new DentalTreatmentFormModel();
		formData.id = viewData.id;
		formData.service_id = viewData.service_id?.id;
		formData.service_name = viewData.service_id?.item_name_english;
		formData.service_name_local = viewData.service_id?.item_name_local;
		formData.service_diagnosis =
			viewData.service_id?.diagnosis_obj?.map(
				row => `${row.medical_code_parent_obj.code_name} : ${row.medical_code_child_obj.english_name}`
			) ?? [];
		formData.quantity = viewData.quantity;
		formData.tooth_and_areas = {
			selected_items: viewData?.tooth_and_areas?.map(row => DentalToothAndAreaFormModel.mapFromViewModel(row)) ?? []
		};
		formData.tooth_area_label =
			viewData?.tooth_and_areas?.map(row => `${row.name} : ${row.area.map(area => area.surface_no).join(", ")}`) ?? [];
		formData.status_id = viewData.status_id?.id;
		formData.status_name = viewData.status_id?.name;
		formData.visit_start_date = viewData.visit_start_date;
		formData.service_start_date = viewData.service_start_date;
		formData.start_time = viewData.start_time;
		formData.end_time = viewData.end_time;
		formData.duration = viewData.duration;
		formData.assigned_to_id = viewData.assigned_to_id;
		formData.assigned_to_name = viewData.assigned_to_name;
		formData.doctor_id = viewData.doctor_id;
		formData.doctor_uuid = viewData.doctor_uuid;
		formData.doctor_name = viewData.doctor_name;
		formData.doctor_organization_id = viewData.doctor_organization_id;
		formData.doctor_name = viewData.doctor_name;
		formData.doctor_organization_id = viewData.doctor_organization_id;
		formData.billing_status_id = viewData.billing_status_id?.id;
		formData.price = viewData.price ?? (viewData.service_id?.pricing?.opd_price ?? 0);
    formData.service_item_price = (viewData.service_id?.pricing?.opd_price ?? 0);
		formData.note = viewData.note;
		formData.patient_id = viewData.patient_id;
		formData.patient_uuid = viewData.patient_uuid;
		formData.patient_name = viewData.patient_name;
		formData.visit_id = viewData.visit_id;
		formData.visit_uuid = viewData.visit_uuid;
		formData.department_id = viewData.department_id;
		formData.department_uuid = viewData.department_uuid;
		formData.hospital_uuid = viewData.hospital_uuid;
		formData.patient_type = viewData.patient_type?.id;
		formData.timer_status = viewData?.timer_status ?? TimerEnumStatus.START;

		return formData;
	}
}

interface IDentalToothAndAreaForm {
	parent_id: FormControl<string | number | null> | number | string | null;
	child_ids: FormControl<(number | string)[] | null> | number[] | null;
}

export class DentalToothAndAreaForm implements IDentalToothAndAreaForm {
	parent_id = new FormControl<number | string | null>(null, { validators: [Validators.required], nonNullable: true });
	child_ids = new FormControl<(number | string | string)[] | null>([], {
		validators: [Validators.required],
		nonNullable: true
	});
}

export class DentalToothAndAreaFormModel {
	parent_id: number;
	child_ids: (number | string)[];

	static mapFromViewModel(viewData: IToothAndArea): DentalToothAndAreaFormModel {
		const formData = new DentalToothAndAreaFormModel();

		formData.parent_id = viewData.id;
		formData.child_ids = Array.isArray(viewData?.area) ? viewData?.area?.map(area => area.id) : [];

		return formData;
	}
}
