import { FormControl, Validators } from "@angular/forms";
import { IManageUserInfo, IManageUserInfoUser } from "../../interfaces/http/ISetting";

interface IManageUserForm {
  county: FormControl<string | null> | string | null;
  county_id: FormControl<number | null> | number | null;
  status: FormControl<string | null> | string | null;
  status_id: FormControl<number | null> | number | null;
  users: FormControl<IManageUserInfoUser[] | null> | IManageUserInfoUser[] | null;
}

export class ManageUserForm implements IManageUserForm {
  county = new FormControl<string | null>(null);
  county_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
  status = new FormControl<string | null>(null);
  status_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
  users = new FormControl<IManageUserInfoUser[] | null>(null);
}

export class ManageUserFormModel implements IManageUserForm {
	county: string;
	county_id: number;
	status: string;
	status_id: number;
	users: IManageUserInfoUser[];

	static mapFromViewModel(viewData: IManageUserInfo): ManageUserFormModel {
		const formData = new ManageUserFormModel();
		formData.county = viewData.county;
		formData.county_id = viewData.county_id;
		formData.status = viewData.status;
		formData.status_id = viewData.status_id;
		formData.users = viewData.users;
		return formData;
	}
}
