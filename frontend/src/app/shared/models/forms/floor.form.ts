import { FormControl, Validators } from "@angular/forms";
import { ProgressStatus } from "@shared/models/computed-classes/progress-status";
import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { FloorViewModel } from "@shared/models/view/floor.view";

interface IFloorForm {
	idUlid: FormControl<string | null> | string | null;
	id: FormControl<string | null> | string | null;
	floorId: FormControl<string> | string;
	floorName: FormControl<string> | string;
	msoIdUlid: FormControl<string | null> | string | null;
	description: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
}

export class FloorForm implements IFloorForm {
	idUlid = new FormControl<string | null>(null);
	id = new FormControl<string | null>(null);
	floorId = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	floorName = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	msoIdUlid = new FormControl<string | null>(null);
	description = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	recordVersion = new FormControl<number | null>(null);
}

export class FloorFormModel extends ProgressStatus implements IFloorForm, IConcurrencyRequest {
	idUlid: string | null;
	id: string | null;
	floorId: string;
	floorName: string;
	description: string;
	msoIdUlid: string | null;
	note: string;
	recordVersion?: number;

	static mapFromViewModel(viewData: FloorViewModel): FloorFormModel {
		const formData = new FloorFormModel();
		formData.idUlid = viewData.idUlid;
		formData.id = viewData.idUlid;
		formData.floorId = viewData.floorId;
		formData.floorName = viewData.title;
		formData.description = viewData.description;
		formData.note = viewData.note;
		formData.msoIdUlid = viewData.msoIdUlid;
		formData.recordVersion = viewData.recordVersion;
		return formData;
	}
}
