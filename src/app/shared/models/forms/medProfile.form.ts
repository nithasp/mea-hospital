import { FormControl, Validators } from "@angular/forms";
import { IPDPharmacyMedProfileViewModel } from "../view/medProfile.view";

interface ImedProfileForm {
  first_dose: FormControl<number> | number;
  next_dose: FormControl<number> | number;
}

export class MedProfileForm implements ImedProfileForm {
  first_dose=new FormControl<number>(0, {
    validators: [Validators.required],
    nonNullable: true
  });
  
  next_dose = new FormControl<number>(0, {
    validators: [Validators.required],
    nonNullable: true
  });
  



	static mapFromViewModel(viewData: IPDPharmacyMedProfileViewModel): any {
		const formData = new IPDPharmacyMedProfileViewModel();
    formData.first_dose = viewData?.first_dose;
    formData.next_dose = viewData?.next_dose;
    return formData;
  
}
}