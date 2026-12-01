import { FormControl, Validators } from "@angular/forms";

import { WardSetupWardViewModel } from "../view/ward-setup-ward-view";

interface IWardSetupWardForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;

	ward_id?: FormControl<string | null> | string | null;
	ward_name: FormControl<string | null> | string | null;
	hospital_uuid: FormControl<string | null> | string | null;
	hospital_name: FormControl<string | null> | string | null;
	building_name: FormControl<string | null> | string | null;
	building_uuid: FormControl<string | null> | string | null;
	floor_name: FormControl<string | null> | string | null;
	floor_uuid: FormControl<string | null> | string | null;
	department_name: FormControl<string | null> | string | null;
	department_uuid: FormControl<string | null> | string | null;
	station_name: FormControl<string | null> | string | null;
	station_uuid: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	pharmacy_outlet: FormControl<number | null> | number | null;
	lab_outlet: FormControl<number | null> | number | null;
	radiology_outlet: FormControl<number | null> | number | null;
}

export class WardSetupWardForm implements IWardSetupWardForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);

	ward_id? = new FormControl<string | null>(null);
	ward_name = new FormControl<string | null>(null, Validators.required);
	hospital_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	hospital_name = new FormControl<string | null>(null);
	building_name = new FormControl<string | null>(null);
	building_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	floor_name = new FormControl<string | null>(null);
	floor_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });

	department_name = new FormControl<string | null>(null);
	department_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });

	station_name = new FormControl<string | null>(null);
	station_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	note = new FormControl<string | null>(null);
	pharmacy_outlet = new FormControl<number | null>(null, Validators.required);
	lab_outlet = new FormControl<number | null>(null);
	radiology_outlet = new FormControl<number | null>(null);
}

export class WardSetupWardFormModel {
	id: number;
	is_active: number;

	ward_id?: string;
	ward_name: string;
	hospital_uuid: string;
	hospital_name: string;
	building_name: string;
	building_uuid: string;
	floor_name: string;
	floor_uuid: string;
	department_name: string;
	department_uuid: string;
	station_name: string;
	station_uuid: string;
	note: string;
	pharmacy_outlet: number;
	lab_outlet: number;
	radiology_outlet: number;

	static mapFromViewModel(viewData: WardSetupWardViewModel): WardSetupWardFormModel {
		const formData = new WardSetupWardFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		formData.ward_name = viewData.ward_name;
		formData.hospital_uuid = viewData.hospital_uuid;
		formData.hospital_name = viewData.hospital_name;
		formData.building_name = viewData.building_name;
		formData.building_uuid = viewData.building_uuid;
		formData.floor_name = viewData.floor_name;
		formData.floor_uuid = viewData.floor_uuid;
		formData.department_name = viewData.department_name;
		formData.department_uuid = viewData.department_uuid;
		formData.station_name = viewData.station_name;
		formData.station_uuid = viewData.station_uuid;
		formData.note = viewData.note;
		formData.pharmacy_outlet = viewData.pharmacy_outlet;
		formData.lab_outlet = viewData.lab_outlet;
		formData.radiology_outlet = viewData.radiology_outlet;

		return formData;
	}
}
