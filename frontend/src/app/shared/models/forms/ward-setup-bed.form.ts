import { FormControl, FormGroup, Validators } from "@angular/forms";

import { WardSetupBedViewModel } from "../view/ward-setup-bed.view";

interface IWardSetupBedForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
	hospital : FormControl<string | null> | string | null;
	building : FormControl<string | null> | string | null;
	floor : FormControl<string | null> | string | null;
	department : FormControl<string | null> | string | null;
	ward : FormControl<string | null> | string | null;
	nurse_station : FormControl<string | null> | string | null;
	room_type : FormControl<string | null> | string | null;
	room_no : FormControl<string | null> | string | null;
	room_id : FormControl<number | null> | string | null;

	bed_duration: FormControl<string | null> | string | null;
	bed_no : FormControl<string | null> | string | null;
    bed_id : FormControl<number | null> | string | null;
	room_info : FormControl<any | null> | string | null;
    bed_daily_charge : FormControl<string | null> | string | null;
    bed_nursing_charge : FormControl<string | null> | string | null;
    bed_hospital_charge : FormControl<string | null> | string | null;
    bed_other_charge : FormControl<string | null> | string | null;
	bed_status : FormControl<string | null> | string | null;
}

export class WardSetupBedForm implements IWardSetupBedForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
	hospital = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true  });
	building = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true  });
	floor = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true  });
	department = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true  });
	ward = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true  });
	nurse_station = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true  });
	room_type = new FormControl<string | null>(null);
	room_no = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true  });
	room_id = new FormControl<number | null>(null);
	bed_duration = new FormControl<any | null>('00:00')
	bed_no = new FormControl<string | null>(null);
    bed_id = new FormControl<number | null>(null);
	room_info = new FormControl<any | null>(null);
    bed_daily_charge = new FormControl<string | null>(null);
    bed_nursing_charge = new FormControl<string | null>(null);
    bed_hospital_charge = new FormControl<string | null>(null);
    bed_other_charge = new FormControl<string | null>(null);
	bed_status = new FormControl<string | null>(null);
}
export class WardSetupBedFormModel {
	id: number;
	is_active: number;

	hospital:string;
	building :string;
	floor :string;
	department :string;
	ward :any;
	nurse_station :string;
	room_type :any;
	room_no :any;
	room_id :number;

	bed_duration:any;
    bed_no:string;
    bed_id:number;
    bed_daily_charge:any;
    bed_nursing_charge:any;
    bed_hospital_charge:any;
    bed_other_charge:any;
	bed_status:any;
	room_info:number|any;  

	static mapFromViewModel(viewData: WardSetupBedViewModel): WardSetupBedFormModel {
		const formData = new WardSetupBedFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;
		formData.bed_duration = viewData.bed_duration;
		formData.bed_no = viewData.bed_no;
		formData.bed_id = viewData.bed_id;
		formData.room_no = viewData.room_info?.id;
		formData.bed_daily_charge = viewData.bed_daily_charge?.id;
		formData.bed_nursing_charge = viewData.bed_nursing_charge?.id;
		formData.bed_hospital_charge = viewData.bed_hospital_charge?.id;
		formData.bed_other_charge = viewData.bed_other_charge?.id; 
		formData.ward = viewData.room_info?.ward.id
		formData.bed_status = viewData.bed_status;
		formData.department = viewData.room_info?.ward.department_uuid;
		formData.building = viewData.room_info?.ward.building_uuid;
		formData.hospital = viewData.room_info?.ward.hospital_uuid;
		formData.floor = viewData.room_info?.ward.floor_uuid;
		formData.nurse_station = viewData.room_info?.ward.station_name;
		formData.room_info = viewData.room_info;
		formData.room_id = viewData.room_info.id;
		formData.room_type = viewData.room_info?.room_type?.room_type;
		//

		return formData;
	}
}
