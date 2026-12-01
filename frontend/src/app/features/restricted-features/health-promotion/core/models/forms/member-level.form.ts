import { FormControl, Validators } from "@angular/forms";
import { IAddMemberLevel } from "../../interfaces/http/ISetting";

interface IAddMemberLevelForm {
  member_level_id: FormControl<string | number | null> | string | number | null;
  condition_id: FormControl<number | null> | number | null;
  amount: FormControl<number | null> | number | null;
  average_type: FormControl<string | null> | string | null;
}

export class AddMemberLevelForm implements IAddMemberLevelForm {
  member_level_id = new FormControl<string | number | null>(null);
  condition_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
  amount = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
  average_type = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
}

export class AddMemberLevelFormModel implements IAddMemberLevelForm {
	member_level_id: string | number;
	condition_id: number;
	amount: number;
	average_type: string;

	static mapFromViewModel(viewData: IAddMemberLevel): AddMemberLevelFormModel {
		const formData = new AddMemberLevelFormModel();
		formData.member_level_id = viewData.member_level_id;
		formData.condition_id = viewData.condition_id;
		formData.amount = viewData.amount;
		formData.average_type = viewData.average_type;
		return formData;
	}
}
