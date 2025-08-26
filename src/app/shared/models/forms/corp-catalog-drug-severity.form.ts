import { FormControl } from "@angular/forms";
import { CorpCatalogDrugSeverityViewModel } from "../view/corp-catalog-drug-severity.view";

interface ICorpCatalogDrugSeverityForm {
	id: FormControl<number | null> | number | null;
	severity_type: FormControl<string | null> | string | null;
	color_code: FormControl<string | null> | string | null;
	severity_status: FormControl<number | null> | number | null;
	is_active: FormControl<boolean | null> | boolean | null;
}

export class CorpCatalogDrugSeverityForm implements ICorpCatalogDrugSeverityForm {
	id = new FormControl<number | null>(null);
	severity_type = new FormControl<string | null>(null);
	color_code = new FormControl<string | null>(null);
	severity_status = new FormControl<number | null>(null);
	is_active = new FormControl<boolean | null>(null);
}

export class CorpCatalogDrugSeverityFormModel implements ICorpCatalogDrugSeverityForm {
	id: number;
	severity_type: string;
	color_code: string;
	severity_status: number;
	is_active: boolean;

	static mapFromViewModel(viewData: CorpCatalogDrugSeverityViewModel): CorpCatalogDrugSeverityFormModel {
		const formData = new CorpCatalogDrugSeverityFormModel();
		formData.id = viewData.id;
		formData.severity_type = viewData.severity_type;
		formData.color_code = viewData.color_code;
		formData.severity_status = viewData.severity_status;
		formData.is_active = !!viewData.is_active;
		return formData;
	}
}
