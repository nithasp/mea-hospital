import { FormControl, Validators } from "@angular/forms";
import { IFaq } from "../../interfaces/http/IFaq";

interface IFaqForm {
  amount: FormControl<number | null> | number | null;
  detail: FormControl<string | null> | string | null;
  id: FormControl<number | null> | number | null;
  status: FormControl<number | null> | number | null;
  title: FormControl<string | null> | string | null;
}

export class FaqForm implements IFaqForm {
  amount = new FormControl<number | null>(null);
  detail = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
  id = new FormControl<number | null>(null);
  status = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
  title = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
}

export class FaqFormModel implements IFaqForm {
	amount: number;
	detail: string;
	id: number;
	status: number;
	title: string;

	static mapFromViewModel(viewData: IFaq): FaqFormModel {
		const formData = new FaqFormModel();
		formData.detail = viewData.detail;
		formData.status = viewData.status;
		formData.id = viewData.id;
		formData.status = viewData.status;
		formData.title = viewData.title;
		return formData;
	}
}
