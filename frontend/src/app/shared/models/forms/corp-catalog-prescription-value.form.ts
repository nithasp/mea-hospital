import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import {
	CorpCatalogPrescriptionFrequencyViewModel,
	CorpCatalogPrescriptionIntakeOptionViewModel,
	CorpCatalogPrescriptionIntakeViewModel,
	CorpCatalogPrescriptionRouteActionViewModel,
	CorpCatalogPrescriptionRouteViewModel
} from "../view/corp-catalog-prescription-value.view";

interface ICorpCatalogPrescriptionRouteForm {
	id?: FormControl<number | null> | number | null;
	route_name: FormControl<string | null> | string | null;
	route_name_local: FormControl<string | null> | string | null;
	action_list:
		| FormArray<FormGroup<CorpCatalogPrescriptionRouteActionForm>>
		| CorpCatalogPrescriptionRouteActionFormModel[]
		| null;
}

export class CorpCatalogPrescriptionRouteForm implements ICorpCatalogPrescriptionRouteForm {
	id = new FormControl<number | null>(null);
	route_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	route_name_local = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	action_list = new FormArray<FormGroup<CorpCatalogPrescriptionRouteActionForm>>([]);
	is_active = new FormControl<number | null>(1);
}

export class CorpCatalogPrescriptionRouteFormModel implements ICorpCatalogPrescriptionRouteForm {
	id?: number;
	route_name: string;
	route_name_local: string;
	is_active: number;
	action_list: CorpCatalogPrescriptionRouteActionFormModel[];

	static mapFromViewModel(viewData: CorpCatalogPrescriptionRouteViewModel): CorpCatalogPrescriptionRouteFormModel {
		const formData = new CorpCatalogPrescriptionRouteFormModel();
		formData.id = viewData.id;
		formData.route_name = viewData.route_name;
		formData.route_name_local = viewData.route_name_local;
		formData.action_list = viewData.action_list;
		formData.is_active = viewData.is_active;
		return formData;
	}
}

interface ICorpCatalogPrescriptionRouteActionForm {
	id: FormControl<number | null> | number | null;
	action_name: FormControl<string | null> | string | null;
	action_name_local: FormControl<string | null> | string | null;
}

export class CorpCatalogPrescriptionRouteActionForm implements ICorpCatalogPrescriptionRouteActionForm {
	id = new FormControl<number | null>(null);
	action_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	action_name_local = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	is_active = new FormControl<number | null>(1);
}

export class CorpCatalogPrescriptionRouteActionFormModel implements ICorpCatalogPrescriptionRouteActionForm {
	id: number;
	action_name: string;
	action_name_local: string;
	is_active: number;

	static mapFromViewModel(
		viewData: CorpCatalogPrescriptionRouteActionViewModel
	): CorpCatalogPrescriptionRouteActionFormModel {
		const formData = new CorpCatalogPrescriptionRouteActionFormModel();
		formData.id = viewData.id;
		formData.action_name = viewData.action_name;
		formData.action_name_local = viewData.action_name_local;
		formData.is_active = viewData.is_active;
		return formData;
	}
}

interface ICorpCatalogPrescriptionFrequencyForm {
	id: FormControl<number | null> | number | null;
	frequency_name: FormControl<string | null> | string | null;
	frequency_name_local: FormControl<string | null> | string | null;
	quantity: FormControl<number | null> | number | null;
	ipd_standard_time:
		| FormGroup<IIcdStandardTime>
		| null
		| {
				id: number;
				frequency_time_text: string;
				frequency_time: Array<string>;
				is_prn: boolean;
		  };
}

export interface IIcdStandardTime {
	frequency_time_text: FormControl<string | null>;
	frequency_time: FormArray<FormControl<string | null>>;
	is_prn: FormControl<boolean | null>;
}

export class CorpCatalogPrescriptionFrequencyForm implements ICorpCatalogPrescriptionFrequencyForm {
	id = new FormControl<number | null>(null);
	frequency_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	frequency_name_local = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	quantity = new FormControl<number | null>(1, {
		validators: [Validators.required],
		nonNullable: true
	});
	is_active = new FormControl<number | null>(1);
	ipd_standard_time = new FormGroup<IIcdStandardTime>(
		{
			frequency_time_text: new FormControl<string | null>(null),
			frequency_time: new FormArray<FormControl<string | null>>([
				new FormControl<string | null>(null)
			]),
			is_prn: new FormControl<boolean | null>(null)
		},
		[Validators.required]
	);
}

export class CorpCatalogPrescriptionFrequencyFormModel implements ICorpCatalogPrescriptionFrequencyForm {
	id: number;
	frequency_name: string;
	frequency_name_local: string;
	quantity: number;
	is_active: number;
	frequency_time_obj: Array<string> | null;
	is_prn: boolean;
	ipd_standard_time: any;

	static mapFromViewModel(
		viewData: CorpCatalogPrescriptionFrequencyViewModel
	): CorpCatalogPrescriptionFrequencyFormModel {
		const formData = new CorpCatalogPrescriptionFrequencyFormModel();
		formData.id = viewData.id;
		formData.frequency_name = viewData.frequency_name;
		formData.frequency_name_local = viewData.frequency_name_local;
		formData.quantity = viewData.quantity;
		formData.is_active = viewData.is_active;
		formData.frequency_time_obj = viewData.frequency_time_obj;
		formData.is_prn = viewData.is_prn ? true : false;
		formData.ipd_standard_time = {
			frequency_time_text: viewData.frequency_time_obj ? viewData.frequency_time_obj.join(", ") : "-",
			is_prn: viewData.is_prn ? true : false
		};

		return formData;
	}
}

interface ICorpCatalogPrescriptionIntakeForm {
	id?: FormControl<number | null> | number | null;
	intake_name: FormControl<string | null> | string | null;
	intake_name_local: FormControl<string | null> | string | null;
	option_list:
		| FormArray<FormGroup<CorpCatalogPrescriptionIntakeOptionForm>>
		| CorpCatalogPrescriptionIntakeOptionFormModel[]
		| null;
}

export class CorpCatalogPrescriptionIntakeForm implements ICorpCatalogPrescriptionIntakeForm {
	id = new FormControl<number | null>(null);
	intake_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	intake_name_local = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	option_list = new FormArray<FormGroup<CorpCatalogPrescriptionIntakeOptionForm>>([]);
	is_active = new FormControl<number | null>(1);
}

export class CorpCatalogPrescriptionIntakeFormModel implements ICorpCatalogPrescriptionIntakeForm {
	id?: number;
	intake_name: string;
	intake_name_local: string;
	is_active: number;
	option_list: CorpCatalogPrescriptionIntakeOptionFormModel[];

	static mapFromViewModel(viewData: CorpCatalogPrescriptionIntakeViewModel): CorpCatalogPrescriptionIntakeFormModel {
		const formData = new CorpCatalogPrescriptionIntakeFormModel();
		formData.id = viewData.id;
		formData.intake_name = viewData.intake_name;
		formData.intake_name_local = viewData.intake_name_local;
		formData.option_list = viewData.option_list;
		formData.is_active = viewData.is_active;
		return formData;
	}
}

interface ICorpCatalogPrescriptionIntakeOptionForm {
	id: FormControl<number | null> | number | null;
	option_name: FormControl<string | null> | string | null;
	option_name_local: FormControl<string | null> | string | null;
}

export class CorpCatalogPrescriptionIntakeOptionForm implements ICorpCatalogPrescriptionIntakeOptionForm {
	id = new FormControl<number | null>(null);
	option_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	option_name_local = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	is_active = new FormControl<number | null>(1);
}

export class CorpCatalogPrescriptionIntakeOptionFormModel implements ICorpCatalogPrescriptionIntakeOptionForm {
	id: number;
	option_name: string;
	option_name_local: string;
	is_active: number;

	static mapFromViewModel(
		viewData: CorpCatalogPrescriptionIntakeOptionViewModel
	): CorpCatalogPrescriptionIntakeOptionFormModel {
		const formData = new CorpCatalogPrescriptionIntakeOptionFormModel();
		formData.id = viewData.id;
		formData.option_name = viewData.option_name;
		formData.option_name_local = viewData.option_name_local;
		formData.is_active = viewData.is_active;
		return formData;
	}
}
