import { forkJoin } from "rxjs";
import { Country } from "ngx-mat-intl-tel-input/lib/model/country.model";

import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ContactTypeEnum } from "@shared/enums/contact-type.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { PhoneTypeEnum } from "@shared/enums/phone-type.enum";
import { RelatedPersonTypeEnum } from "@shared/enums/related-person-type.enum";
import { RelationEntityEnum } from "@shared/enums/relation-entity.enum";
import { validatorFnType } from "@shared/models/computed-types/types";
import { RelativeContactPersonForm, RelativeContactPersonFormModel } from "@shared/models/forms/contact-person.form";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { RelativeContactPersonViewModel } from "@shared/models/view/contact-person.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";

@Component({
	selector: "app-relation-contact-person-form",
	templateUrl: "./relation-contact-person-form.component.html",
	styleUrls: ["./relation-contact-person-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class RelationContactPersonFormComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() showAddMoreOption = false;
	@Input() isEditMode: boolean;
	@Input() saveRelativeContactPerson: RelativeContactPersonViewModel[] = [];
	@Input() relativeContactPersonData?: RelativeContactPersonViewModel;

	relativeContactPersonForm: FormGroup<RelativeContactPersonForm>;

	resetContactFlag = false;
	otherRelationId: number | undefined;

	contactTypes: Array<IMasterData> = [];
	phoneTypes: Array<IMasterData> = [];
	relationTypes: Array<IMasterData> = [];
	relationEntityEnum = RelationEntityEnum;
	locallyAddedRelationContactPerson: Array<RelativeContactPersonFormModel> = [];
	deletedContacts: Array<string> = [];

	editFlag = false;
	editIndex: number;

	constructor(private fb: FormBuilder, private masterDataService: MasterDataService, private formService: FormService) {
		super();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["relativeContactPersonData"] && !changes["relativeContactPersonData"].firstChange) {
			this.initializeForm();
			this.getType();
		}
	}

	ngOnInit() {
		this.initializeForm();
		this.getType();
	}

	initializeForm() {
		this.relativeContactPersonForm = this.fb.group<RelativeContactPersonForm>(new RelativeContactPersonForm());
		if (this.relativeContactPersonData) {
			this.relativeContactPersonForm.patchValue(
				RelativeContactPersonFormModel.mapFromViewModel(this.relativeContactPersonData)
			);
			this.formService.setInitialFormValue(this.relativeContactPersonForm.value);
		}
	}

	getType() {
		forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.CONTACT_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.PHONE_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.PERSON_RELATION)
		])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([contactTypes, phoneTypes, relationTypes]) => {
					this.contactTypes = contactTypes.items;
					this.phoneTypes = phoneTypes.items;
					this.relationTypes = relationTypes.items;
					this.setTypes();
				}
			});
	}

	setCountryCodeForPhoneNumber(selectedCountry: Country) {
		this.relativeContactPersonForm.patchValue({
			phoneNumberCountryCode: selectedCountry.dialCode
		});
	}

	deleteClickHandler(index: number) {
		if (this.locallyAddedRelationContactPerson[index].idInt) {
			this.deletedContacts.push(this.locallyAddedRelationContactPerson[index].relatedPersonIdUlid as string);
		}
		this.locallyAddedRelationContactPerson.splice(index, 1);
		this.editIndex = -1;
		this.resetContactFlag = true;
		this.resetForm();
	}

	editClickHandler(data: {
		index: number | null;
		relativeContactPerson: RelativeContactPersonViewModel | RelativeContactPersonFormModel | null;
	}) {
		this.editIndex = data.index as number;
		this.relativeContactPersonForm.patchValue(data.relativeContactPerson as RelativeContactPersonFormModel);
		this.editFlag = !this.editFlag;
	}

	addNewForm(isEditMode: boolean) {
		this.relativeContactPersonForm.controls.relationId.patchValue(this.otherRelationId as number);
		this.relativeContactPersonForm.markAllAsTouched();
		if (this.relativeContactPersonForm.invalid) {
			return;
		}
		const formData = new RelativeContactPersonFormModel();
		Object.assign(formData, this.relativeContactPersonForm.value as RelativeContactPersonFormModel);
		if (isEditMode) {
			this.locallyAddedRelationContactPerson.splice(this.editIndex, 1, formData);
		} else {
			this.locallyAddedRelationContactPerson.push(formData);
		}
		this.resetForm();
	}

	resetForm() {
		this.editIndex = -1;
		this.resetContactFlag = !this.resetContactFlag;
		this.relativeContactPersonForm.reset();
		this.editFlag = !this.editFlag;
	}

	private setTypes() {
		const personalTypeId = this.contactTypes.find(type => type.label === ContactTypeEnum.PERSONAL)?.idInt;
		this.relativeContactPersonForm.controls.contactType.patchValue(personalTypeId as number);
		const mobileTypeId = this.phoneTypes.find(type => type.label === PhoneTypeEnum.MOBILE)?.idInt;
		this.relativeContactPersonForm.controls.phoneType.patchValue(mobileTypeId as number);
		const otherRelationId = this.relationTypes.find(type => type.label === RelatedPersonTypeEnum.OTHER)?.idInt;
		this.otherRelationId = otherRelationId;
		this.relativeContactPersonForm.controls.relationId.patchValue(otherRelationId as number);
	}

	relativeContactFormValue: validatorFnType<FormGroup<RelativeContactPersonForm>> = () => ({
		group: this.relativeContactPersonForm,
		fields: ["phoneNumberWithCountryCode", "relation", "name"]
	});
}
