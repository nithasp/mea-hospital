import { FormControl, FormGroup } from "@angular/forms";

import { OrRoomViewModel } from "../view/or-room.view";

interface IOrRoomForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
}

export class OrRoomForm implements IOrRoomForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class OrRoomFormModel {
	id: number;
	is_active: number;

	static mapFromViewModel(viewData: OrRoomViewModel): OrRoomFormModel {
		const formData = new OrRoomFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		return formData;
	}
}
