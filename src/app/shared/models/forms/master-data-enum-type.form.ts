import { FormControl } from "@angular/forms";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

export interface IMasterDataEnumTypeV2 {
	metaData: FormControl<AutoCompleteOption<any> | null>;
	checked: FormControl<boolean | null>;
}
export class MasterDataEnumTypeFormV2 implements IMasterDataEnumTypeV2 {
	metaData: FormControl<AutoCompleteOption<any> | null> = new FormControl(null);
	checked: FormControl<boolean | null> = new FormControl(null);

	static mapFromViewModel(viewData: AutoCompleteOption<any>) {
		const formData: IMasterDataEnumTypeV2 = new MasterDataEnumTypeFormV2();

		formData.checked.setValue(false);
		formData.metaData.setValue(viewData);

		return formData;
	}
}
