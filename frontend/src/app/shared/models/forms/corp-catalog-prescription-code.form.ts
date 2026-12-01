import { FormControl, FormGroup, Validators } from "@angular/forms";
import { CorpCatalogPrescriptionCodeViewModel } from "../view/corp-catalog-prescription-code.view";
import { NUMBER_REGEXP, NUMBER_WITHOUT_DECIMAL_REGEXP } from "@shared/constants/regexp";

interface ICorpCatalogPrescriptionCodeIntakeForm {
	intake_id: FormControl<number | null> | number | null;
	intake_option_id: FormControl<number[] | null> | number[] | null;
}

export class CorpCatalogPrescriptionCodeIntakeForm implements ICorpCatalogPrescriptionCodeIntakeForm {
	intake_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	intake_option_id = new FormControl<number[] | null>([], {
		validators: [Validators.required],
		nonNullable: true
	});
}

export class CorpCatalogPrescriptionCodeIntakeFormModel implements ICorpCatalogPrescriptionCodeIntakeForm {
	intake_id: number;
	intake_option_id: number[];

	static mapFromViewModel(viewData: {
		intake_id: number;
		intake_option_id: number[];
	}): CorpCatalogPrescriptionCodeIntakeFormModel {
		const formData = new CorpCatalogPrescriptionCodeIntakeFormModel();

		formData.intake_id = viewData.intake_id;
		formData.intake_option_id = viewData.intake_option_id;

		return formData;
	}
}

interface ICorpCatalogPrescriptionCodeIntakeValueForm {
	intake_name: FormControl<string | null> | string | null;
	intake_name_local: FormControl<string | null> | string | null;
	intake_values: FormControl<string[] | null> | string[] | null;
	intake_values_local: FormControl<string[] | null> | string[] | null;
}

export class CorpCatalogPrescriptionCodeIntakeValueForm implements ICorpCatalogPrescriptionCodeIntakeValueForm {
	intake_name = new FormControl<string | null>(null);
	intake_name_local = new FormControl<string | null>(null);
	intake_values = new FormControl<string[] | null>([]);
	intake_values_local = new FormControl<string[] | null>([]);
}

export class CorpCatalogPrescriptionCodeIntakeValueFormModel implements ICorpCatalogPrescriptionCodeIntakeValueForm {
	intake_name: string;
	intake_name_local: string;
	intake_values: string[];
	intake_values_local: string[];

	static mapFromViewModel(viewData: {
		intake_name: string;
		intake_values: string[];
		intake_name_local: string;
		intake_values_local: string[];
	}): CorpCatalogPrescriptionCodeIntakeValueFormModel {
		const formData = new CorpCatalogPrescriptionCodeIntakeValueFormModel();

		formData.intake_name = viewData.intake_name;
		formData.intake_name_local = viewData.intake_name_local;
		formData.intake_values = viewData.intake_values;
		formData.intake_values_local = viewData.intake_values_local;

		return formData;
	}
}

interface ICorpCatalogPrescriptionCodeForm {
	id: FormControl<number | null> | number | null;
	prescription_code: FormControl<string | null> | string | null;
	route: FormControl<number | null> | number | null;
	route_name: FormControl<string | null> | string | null;
	route_name_local: FormControl<string | null> | string | null;
	dispensing_qty: FormControl<number | null> | number | null;
	dispensing_unit: FormControl<number | null> | number | null;
	dispensing_unit_name: FormControl<string | null> | string | null;
	dispensing_unit_name_local: FormControl<string | null> | string | null;
	frequency: FormControl<number | null> | number | null;
	frequency_name: FormControl<string | null> | string | null;
	frequency_name_local: FormControl<string | null> | string | null;
	intake_list: FormGroup<CorpCatalogPrescriptionCodeIntakeForm> | CorpCatalogPrescriptionCodeIntakeFormModel;
	dispense_every: FormControl<string | null> | string | null;
	is_active: FormControl<number | null> | number | null;
}

export class CorpCatalogPrescriptionCodeForm implements ICorpCatalogPrescriptionCodeForm {
	id = new FormControl<number | null>(null);
	prescription_code = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	route_name = new FormControl<string | null>(null);
	route_name_local = new FormControl<string | null>(null);
	route = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	dispensing_qty = new FormControl<number | null>(null, {
		validators: [Validators.pattern(NUMBER_WITHOUT_DECIMAL_REGEXP)]
	});
	dispensing_unit = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	dispensing_unit_name = new FormControl<string | null>(null);
	dispensing_unit_name_local = new FormControl<string | null>(null);
	frequency = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	frequency_name = new FormControl<string | null>(null);
	frequency_name_local = new FormControl<string | null>(null);
	intake_list = new FormGroup<CorpCatalogPrescriptionCodeIntakeForm>(new CorpCatalogPrescriptionCodeIntakeForm());
	intake = new FormGroup<CorpCatalogPrescriptionCodeIntakeValueForm>(new CorpCatalogPrescriptionCodeIntakeValueForm());
	dispense_every = new FormControl<string | null>(null, { validators: [Validators.pattern(NUMBER_REGEXP)] });
	is_active = new FormControl<number | null>(1);
}

export class CorpCatalogPrescriptionCodeFormModel implements ICorpCatalogPrescriptionCodeForm {
	id: number;
	prescription_code: string;
	route: number;
	route_name: string;
	route_name_local: string;
	dispensing_qty: number;
	dispensing_unit: number;
	dispensing_unit_name: string;
	dispensing_unit_name_local: string;
	frequency: number;
	frequency_name: string;
	frequency_name_local: string;
	intake_list: {
		intake_id: number;
		intake_option_id: number[];
	};
	intake: {
		intake_name: string;
		intake_name_local: string;
		intake_values: string[];
		intake_values_local: string[];
	};
	dispense_every: string;
	is_active: number;

	static mapFromViewModel(viewData: CorpCatalogPrescriptionCodeViewModel): CorpCatalogPrescriptionCodeFormModel {
		const formData = new CorpCatalogPrescriptionCodeFormModel();

		formData.id = viewData.id;
		formData.prescription_code = viewData.prescription_code;
		formData.route = viewData.route;
		formData.route_name = viewData.route_obj.action_name;
		formData.route_name_local = viewData.route_obj.action_name_local;
		formData.dispensing_qty = viewData.dispensing_qty;
		formData.dispensing_unit = viewData.dispensing_unit;
		formData.dispensing_unit_name = viewData.dispensing_unit_obj.unit_english;
		formData.dispensing_unit_name_local = viewData.dispensing_unit_obj.unit_local;
		formData.frequency = viewData.frequency;
		formData.frequency_name = viewData.frequency_obj.frequency_name;
		formData.frequency_name_local = viewData.frequency_obj.frequency_name_local;
		formData.intake_list = viewData.intake_list;
		formData.intake = {
			intake_name: viewData.intake_list_obj.intake_name,
			intake_name_local: viewData.intake_list_obj.intake_name_local,
			intake_values: viewData.intake_list_obj.option_list.map(row => row.option_name),
			intake_values_local: viewData.intake_list_obj.option_list.map(row => row.option_name_local)
		};
		formData.dispense_every = viewData.dispense_every;
		formData.is_active = viewData.is_active;

		return formData;
	}
}
