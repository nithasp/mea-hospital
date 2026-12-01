import { FormControl, Validators } from "@angular/forms";
import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { BuildingViewModel } from "@shared/models/view/building.view";

interface IBuildingForm {
	buildingIdUlid: FormControl<string | null> | string | null;
	id: FormControl<string | null> | string | null;
	companyId: FormControl<string | null> | string | null;
	companyName: FormControl<string | null> | string | null;
	entityId: FormControl<string | null> | string | null;
	entityName: FormControl<string | null> | string | null;
	buildingId: FormControl<string> | string;
	buildingName: FormControl<string> | string;
	description: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
}

export class BuildingForm implements IBuildingForm {
	buildingIdUlid = new FormControl<string | null>(null);
	id = new FormControl<string | null>(null);
	companyId = new FormControl<string | null>(null);
	companyName = new FormControl<string | null>(null);
	entityId = new FormControl<string | null>(null);
	entityName = new FormControl<string | null>(null);
	buildingId = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	buildingName = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	description = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	recordVersion = new FormControl<number | null>(null);
}

export class BuildingFormModel implements IBuildingForm, IConcurrencyRequest {
	buildingIdUlid: string | null;
	id: string | null;
	companyId: string | null;
	companyName: string | null;
	entityId: string | null;
	entityName: string | null;
	buildingId: string;
	buildingName: string;
	description: string | null;
	note: string | null;
	recordVersion: number | undefined;

	static mapFromViewModel(viewData: BuildingViewModel): BuildingFormModel {
		const formData = new BuildingFormModel();
		formData.buildingIdUlid = viewData.idUlid;
		formData.id = viewData.id;
		formData.companyId = "";
		formData.companyName = "";
		formData.entityId = "";
		formData.entityName = "";
		formData.buildingId = viewData.id;
		formData.buildingName = viewData.title;
		formData.description = viewData.description;
		formData.note = viewData.note;
		formData.recordVersion = viewData.recordVersion;
		return formData;
	}
}
