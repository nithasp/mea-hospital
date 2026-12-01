import { FormControl, Validators } from "@angular/forms";

import { IAllScore } from "../../interfaces/http/IHealthLibrary";

interface IRubricForm {
	amount: FormControl<number | null> | number | null;
	compliment: FormControl<string | null> | string | null;
	mea_coin: FormControl<number | null> | number | null;
}

export class RubricForm implements IRubricForm {
	amount = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	compliment = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	mea_coin = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
}

export class RubricFormModel implements IRubricForm {
	amount: number;
	compliment: string;
	mea_coin: number;
	static mapFromViewModel(viewData: IAllScore): RubricFormModel {
		const formData = new RubricFormModel();
		formData.amount = viewData.amount;
		formData.compliment = viewData.compliment;
		formData.mea_coin = viewData.mea_coin;
		return formData;
	}
}
