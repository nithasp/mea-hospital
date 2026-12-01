import { FormControl, Validators } from "@angular/forms";

// import { TypeViewModal } from "../view/income-type.view";
import { RoomTypeViewModal } from "../views/roomType.view";

interface IRoomTypeForm {
	is_active: FormControl<number | null> | number | null;
	room_type: FormControl<string | null> | string | null;
  hospital_uuid: FormControl<string | null> | string | null;
	hospital_name: FormControl<string | null> | string | null;
	department_uuid: FormControl<string | null> | string | null;
	department_name: FormControl<string | null> | string | null;
}

export class RoomTypeForm implements IRoomTypeForm {
  id = new FormControl<number | null>(null, { nonNullable: true });
	is_active = new FormControl<number | null>(1);
	room_type = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
  hospital_uuid = new FormControl<string | null>(null);
  hospital_name = new FormControl<string | null>(null);
	department_uuid = new FormControl<string | null>(null);
	department_name = new FormControl<string | null>(null);	
}

export class RoomTypeFormModel implements IRoomTypeForm {
  id: number | null;
	is_active: number | null;
	room_type: string;
  hospital_uuid: string | null;
  hospital_name: string | null;
  department_uuid: string | null;
  department_name: string | null; 

	static mapFromViewModel(viewData: RoomTypeViewModal): RoomTypeFormModel {
		const formData = new RoomTypeFormModel();
    formData.id = viewData.id;
		formData.is_active = viewData.is_active;
		formData.room_type = viewData.room_type;
    formData.hospital_uuid = viewData.hospital_uuid;
    formData.hospital_name = viewData.hospital_name;
    formData.department_uuid = viewData.department_uuid;
    formData.department_name = viewData.department_name;
		return formData;
	}
}
