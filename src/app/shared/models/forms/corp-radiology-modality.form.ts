import { FormControl, Validators } from "@angular/forms";
import { CorpRadiologyModalityViewModel } from "../view/corp-radiology-modality.view";

interface ICorpRadiologyModalityForm {
	id: FormControl<number | null> | number | null;
	modality_id: FormControl<string | null> | string | null;
	modality_name: FormControl<string | null> | string | null;
	modality_desc: FormControl<string | null> | string | null;
	ris_code: FormControl<string | null> | string | null;
	connect_to_ris: FormControl<boolean | null> | boolean | null;
	module: FormControl<string | null> | string | null;
	type: FormControl<string | null> | string | null;
	is_active: FormControl<number | null> | number | null;
}

export class RadiologyModalityForm implements ICorpRadiologyModalityForm {
	id = new FormControl<number | null>(null);
	modality_id = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	modality_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	modality_desc = new FormControl<string | null>(null);
	ris_code = new FormControl<string | null>(null);
	connect_to_ris = new FormControl<boolean | null>(null);
	module = new FormControl<string | null>("radiology");
	type = new FormControl<string | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class RadiologyModalityFormModel implements ICorpRadiologyModalityForm {
	id: number;
	modality_id: string;
	modality_name: string;
	modality_desc: string;
	ris_code: string;
	connect_to_ris: boolean;
	module: string;
	type: string;
	is_active: number;

	static mapFromViewModel(viewData: CorpRadiologyModalityViewModel): RadiologyModalityFormModel {
		const formData = new RadiologyModalityFormModel();
		formData.id = viewData.id;
		formData.modality_id = viewData.modality_id;
		formData.modality_name = viewData.modality_name;
		formData.modality_desc = viewData.modality_desc;
		formData.ris_code = viewData.ris_code;
		formData.connect_to_ris = viewData?.connect_to_ris == "Y" || viewData?.connect_to_ris == true;
		formData.module = viewData.module;
		formData.type = viewData.type;
		formData.is_active = viewData.is_active;
		return formData;
	}
}
