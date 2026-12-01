import { FormControl } from "@angular/forms";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { PatientFamilyHistoryViewModel } from "@shared/models/view/patient-family-history.view";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

interface IPatientFamilyHistoryForm {
	idUlid: FormControl<string | null> | string | null;
	fatherDiseaseTitle: FormControl<string | null> | string | null;
	motherDiseaseTitle: FormControl<string | null> | string | null;
	siblingDiseaseTitle: FormControl<string | null> | string | null;
	otherDiseaseTitle: FormControl<string | null> | string | null;
	diseaseOfFather: FormControl<Array<string>> | Array<string>;
	deletedDiseaseOfFather: FormControl<Array<string>> | Array<string>;
	diseaseOfFatherChips: FormControl<Array<AutoCompleteOption<IMasterData>>> | Array<AutoCompleteOption<IMasterData>>;

	diseaseOfMother: FormControl<Array<string>> | Array<string>;
	deletedDiseaseOfMother: FormControl<Array<string>> | Array<string>;
	diseaseOfMotherChips: FormControl<Array<AutoCompleteOption<IMasterData>>> | Array<AutoCompleteOption<IMasterData>>;

	diseaseOfSiblings: FormControl<Array<string>> | Array<string>;
	deletedDiseaseOfSiblings: FormControl<Array<string>> | Array<string>;
	diseaseOfSiblingsChips: FormControl<Array<AutoCompleteOption<IMasterData>>> | Array<AutoCompleteOption<IMasterData>>;

	diseaseOfOther: FormControl<Array<string>> | Array<string>;
	deletedDiseaseOfOther: FormControl<Array<string>> | Array<string>;
	diseaseOfOtherChips: FormControl<Array<AutoCompleteOption<IMasterData>>> | Array<AutoCompleteOption<IMasterData>>;
	note: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
}

export class PatientFamilyHistoryForm implements IPatientFamilyHistoryForm {
	idUlid = new FormControl<string | null>(null);
	fatherDiseaseTitle = new FormControl<string | null>(null);
	motherDiseaseTitle = new FormControl<string | null>(null);
	siblingDiseaseTitle = new FormControl<string | null>(null);
	otherDiseaseTitle = new FormControl<string | null>(null);
	diseaseOfFather = new FormControl<Array<string>>([], { nonNullable: true });
	deletedDiseaseOfFather = new FormControl<Array<string>>([], { nonNullable: true });
	diseaseOfFatherChips = new FormControl<Array<AutoCompleteOption<IMasterData>>>([], {
		nonNullable: true
	});
	diseaseOfMother = new FormControl<Array<string>>([], { nonNullable: true });
	deletedDiseaseOfMother = new FormControl<Array<string>>([], { nonNullable: true });
	diseaseOfMotherChips = new FormControl<Array<AutoCompleteOption<IMasterData>>>([], {
		nonNullable: true
	});
	diseaseOfSiblings = new FormControl<Array<string>>([], { nonNullable: true });
	deletedDiseaseOfSiblings = new FormControl<Array<string>>([], { nonNullable: true });
	diseaseOfSiblingsChips = new FormControl<Array<AutoCompleteOption<IMasterData>>>([], {
		nonNullable: true
	});
	diseaseOfOther = new FormControl<Array<string>>([], { nonNullable: true });
	deletedDiseaseOfOther = new FormControl<Array<string>>([], { nonNullable: true });
	diseaseOfOtherChips = new FormControl<Array<AutoCompleteOption<IMasterData>>>([], {
		nonNullable: true
	});
	note = new FormControl<string | null>(null);
	recordVersion = new FormControl<number | null>(null);
}

export class PatientFamilyHistoryFormModel implements IPatientFamilyHistoryForm {
	idUlid: string | null;
	fatherDiseaseTitle: string | null;
	motherDiseaseTitle: string | null;
	siblingDiseaseTitle: string | null;
	otherDiseaseTitle: string | null;
	diseaseOfFather: Array<string>;
	deletedDiseaseOfFather: Array<string>;
	diseaseOfFatherChips: Array<AutoCompleteOption<IMasterData>>;

	diseaseOfMother: Array<string>;
	deletedDiseaseOfMother: Array<string>;
	diseaseOfMotherChips: Array<AutoCompleteOption<IMasterData>>;

	diseaseOfSiblings: Array<string>;
	deletedDiseaseOfSiblings: Array<string>;
	diseaseOfSiblingsChips: Array<AutoCompleteOption<IMasterData>>;

	diseaseOfOther: Array<string>;
	deletedDiseaseOfOther: Array<string>;
	diseaseOfOtherChips: Array<AutoCompleteOption<IMasterData>>;
	note: string;
	recordVersion?: number;

	static mapFromViewModel(viewData: PatientFamilyHistoryViewModel): PatientFamilyHistoryFormModel {
		const formData = new PatientFamilyHistoryFormModel();

		formData.idUlid = viewData.idUlid;
		formData.diseaseOfFather = viewData.diseaseOfFatherChips.map(value => value.id) as string[];
		formData.diseaseOfFatherChips = viewData.diseaseOfFatherChips.map(value => {
			return { id: value.id, value: value.value };
		}) as [];

		formData.diseaseOfMother = viewData.diseaseOfMotherChips.map(value => value.id) as string[];
		formData.diseaseOfMotherChips = viewData.diseaseOfMotherChips.map(value => {
			return { id: value.id, value: value.value };
		}) as [];

		formData.diseaseOfSiblings = viewData.diseaseOfSiblingsChips.map(value => value.id) as string[];
		formData.diseaseOfSiblingsChips = viewData.diseaseOfSiblingsChips.map(value => {
			return { id: value.id, value: value.value };
		}) as [];

		formData.diseaseOfOther = viewData.diseaseOfOtherChips.map(value => value.id) as string[];
		formData.diseaseOfOtherChips = viewData.diseaseOfOtherChips.map(value => {
			return { id: value.id, value: value.value };
		}) as [];

		formData.note = viewData.note;
		formData.recordVersion = viewData.recordVersion;

		return formData;
	}
}
