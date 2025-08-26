import { FormControl } from "@angular/forms";

import { OpdCheckupOralViewModel } from "../view/opd-checkup.view";

interface IOpdCheckupOralForm {
  id: FormControl<number | null> | number | null;
	not_decayed: FormControl<boolean | null> | boolean | null;
	teeth_filling: FormControl<boolean | null> | boolean | null;
	teeth_filling_count: FormControl<number | null> | number | null;
	tooth_extraction: FormControl<boolean | null> | boolean | null;
	tooth_extraction_count: FormControl<number | null> | number | null;
	gums_id: FormControl<number | null> | number | null;
	note: FormControl<string | null> | string | null;
	oral_hygiene_id: FormControl<number | null> | number | null;
	tartar: FormControl<boolean | null> | boolean | null;
	oral_ulcer: FormControl<boolean | null> | boolean | null;
	torus_palatinus: FormControl<boolean | null> | boolean | null;
	dentures_to_fixing: FormControl<boolean | null> | boolean | null;
	other: FormControl<boolean | null> | boolean | null;
	other_note: FormControl<string | null> | string | null;
}

export class OpdCheckupOralForm implements IOpdCheckupOralForm {
  id = new FormControl<number | null>(null);
	not_decayed = new FormControl<boolean | null>(null);
	teeth_filling = new FormControl<boolean | null>(null);
	teeth_filling_count = new FormControl<number | null>(null);
	tooth_extraction = new FormControl<boolean | null>(null);
	tooth_extraction_count = new FormControl<number | null>(null);
	gums_id = new FormControl<number | null>(null);
	note = new FormControl<string | null>(null);
	oral_hygiene_id = new FormControl<number | null>(null);
	tartar = new FormControl<boolean | null>(null);
	oral_ulcer = new FormControl<boolean | null>(null);
	torus_palatinus = new FormControl<boolean | null>(null);
	dentures_to_fixing = new FormControl<boolean | null>(null);
	other = new FormControl<boolean | null>(null);
	other_note = new FormControl<string | null>(null);
}

export class OpdCheckupOralFormModel {
  id: number;
	not_decayed: boolean;
	teeth_filling: boolean;
	teeth_filling_count: number;
	tooth_extraction: boolean;
	tooth_extraction_count: number;
	gums_id: number;
	note: string;
	oral_hygiene_id: number;
	tartar: boolean;
	oral_ulcer: boolean;
	torus_palatinus: boolean;
	dentures_to_fixing: boolean;
	other: boolean;
	other_note: string;

	static mapFromViewModel(viewData: OpdCheckupOralViewModel): OpdCheckupOralFormModel {
		const formData = new OpdCheckupOralFormModel();

    formData.id = viewData.id;
		formData.not_decayed = viewData.not_decayed;
		formData.teeth_filling = viewData.teeth_filling;
		formData.teeth_filling_count = viewData.teeth_filling_count;
		formData.tooth_extraction = viewData.tooth_extraction;
		formData.tooth_extraction_count = viewData.tooth_extraction_count;
		formData.gums_id = viewData.gums_type.id;
		formData.note = viewData.note;
		formData.oral_hygiene_id = viewData.oral_hygiene_type.id;
		formData.tartar = viewData.tartar;
		formData.oral_ulcer = viewData.oral_ulcer;
		formData.torus_palatinus = viewData.torus_palatinus;
		formData.dentures_to_fixing = viewData.dentures_to_fixing;
		formData.other = viewData.other;
		formData.other_note = viewData.other_note;

		return formData;
	}
}
