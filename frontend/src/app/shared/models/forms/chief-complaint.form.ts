import { FormControl } from "@angular/forms";
import { ChiefComplaintViewModel } from "@shared/models/view/chief-complaint.view";

interface IChiefComplaintForm {
	chiefComplaint: FormControl<string | null> | string | null;
	presentIllness: FormControl<string | null> | string | null;
}

export class ChiefComplaintForm implements IChiefComplaintForm {
	chiefComplaint = new FormControl<string | null>(null);
	presentIllness = new FormControl<string | null>(null);
}

export class ChiefComplaintFormDataModel implements IChiefComplaintForm {
	chiefComplaint: string;
	presentIllness: string;

	static mapFormViewModel(viewData: ChiefComplaintViewModel): ChiefComplaintFormDataModel {
		const formData = new ChiefComplaintFormDataModel();
		formData.chiefComplaint = viewData.chiefComplaint;
		formData.presentIllness = viewData.presentIllness;
		return formData;
	}
}
