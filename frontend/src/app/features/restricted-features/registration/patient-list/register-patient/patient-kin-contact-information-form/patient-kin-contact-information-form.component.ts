import { Country } from "ngx-mat-intl-tel-input/lib/model/country.model";

import { ChangeDetectorRef, Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AddressFormComponent } from "@shared/components/feature/address-block/address-form/address-form.component";
import { AddressEntityEnum } from "@shared/enums/address-entity.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { RelatedPersonTypeEnum } from "@shared/enums/related-person-type.enum";
import { RelationEntityEnum } from "@shared/enums/relation-entity.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { getFullName } from "@shared/functions/translation.functions";
import { checkForFirstNameRequiredValidation } from "@shared/functions/utility.functions";
import { validatorFnType } from "@shared/models/computed-types/types";
import { AddressFormModel } from "@shared/models/forms/address.form";
import { PatientKinContactForm, RelativeContactPersonFormModel } from "@shared/models/forms/contact-person.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { AddressViewModel } from "@shared/models/view/address.view";
import { RelativeContactPersonViewModel } from "@shared/models/view/contact-person.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-patient-kin-contact-information-form",
	templateUrl: "./patient-kin-contact-information-form.component.html",
	styleUrls: ["./patient-kin-contact-information-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class PatientKinContactInformationFormComponent extends BaseComponent implements OnInit {
	@ViewChild("kinContactAddressComponentRef") kinContactAddressComponentRef: AddressFormComponent;

	@Input() isPopupView = false;
	@Input() bindAddress = false;
	@Input() isEditAllowed = true;
	@Input() relativeDetails?: RelativeContactPersonViewModel[];
	@Input() patientAddressDetails: AddressViewModel[] = [];

	relationTypes: Array<IMasterData> = [];
	relationEntityEnum = RelationEntityEnum;
	kinFormGroup: FormGroup<PatientKinContactForm>;
	editIndex: number;
	resetContactFlag: boolean;
	addressEntityEnum = AddressEntityEnum;
	provinceResetFlag = false;
	districtResetFlag = false;
	subDistrictResetFlag = false;

	locallyAddedContact: Array<RelativeContactPersonFormModel> = [];
	locallyDeletedContact: string[] = [];

	constructor(
		private fb: FormBuilder,
		private autocompleteService: AutocompleteService,
		private masterDataService: MasterDataService,
		private changeDetectorRef: ChangeDetectorRef,
	) {
		super();
	}

	initials = (pageConfig: ICommonFilters, search: string) => {
		const initialId = this.kinFormGroup.controls.initialsId.value;
		pageConfig.q.selectedIdOnTop = initialId ? [initialId] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, title: search };
		return this.autocompleteService.getMasterType(MasterDataEnum.INITIALS);
	};

	initialsThai = (pageConfig: ICommonFilters, search: string) => {
		const initialId = this.kinFormGroup.controls.initialsId.value;
		pageConfig.q.selectedIdOnTop = initialId ? [initialId] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, title: search };
		return this.autocompleteService.getMasterType(MasterDataEnum.INITIALS, {}, "all", TranslationLanguageEnum.THAI);
	};

	ngOnInit() {
		this.initializeForm();
		this.getType();
	}

	initializeForm() {
		this.kinFormGroup = this.fb.group(new PatientKinContactForm());
		if (!this.bindAddress) {
			this.kinFormGroup.removeControl("address");
		}
		if (this.relativeDetails?.length)
			this.relativeDetails.map(item => {
				const formValue = RelativeContactPersonFormModel.mapFromViewModel(item);
				this.locallyAddedContact.push(formValue);
			});
	}

	setInitials(initials: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>, isThai: boolean = true) {
		if (!initials) {
			this.kinFormGroup.controls.initialsId.reset();
			this.kinFormGroup.controls.initialValue.reset();
			this.kinFormGroup.controls.initialsIdTh.reset();
			return;
		}
		if (!Array.isArray(initials) && initials?.id) {
			if (isThai) {
				this.kinFormGroup.controls.initialsId.patchValue(initials.id as number);
				this.kinFormGroup.controls.initialsId.updateValueAndValidity();
			} else {
				this.kinFormGroup.controls.initialsIdTh.patchValue(initials.id as number);
				this.kinFormGroup.controls.initialsIdTh.updateValueAndValidity();
			}
			this.kinFormGroup.controls.initialValue.patchValue(initials.data?.label as string);
			this.kinFormGroup.controls.initialValueTh.patchValue(initials.data?.thaiLabel as string);
		}
	}

	private getType() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.PERSON_RELATION)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: relationTypes => {
					this.relationTypes = relationTypes.items;
					this.setType();
				}
			});
	}

	private setType() {
		const otherRelationId = this.relationTypes.find(type => type.label === RelatedPersonTypeEnum.OTHER)?.idInt;
		this.kinFormGroup.controls.relationId.setValue(otherRelationId as number);
	}

	setCountryCodeForMobileNumber(selectedCountry: Country) {
		this.kinFormGroup.controls.personalMobileNumber.patchValue({ countryCode: selectedCountry.dialCode });
	}

	onEditKinInfo(data: {
		index: number | null;
		relativeContactPerson: RelativeContactPersonViewModel | RelativeContactPersonFormModel | null;
	}) {
		this.editIndex = data.index as number;
    const emergencyDetails = data.relativeContactPerson as RelativeContactPersonFormModel;

		this.kinFormGroup.patchValue(emergencyDetails);

    this.kinFormGroup.controls.personalMobileNumber.patchValue({
      phoneNumberCountryCode: emergencyDetails.phoneNumberCountryCode,
      phoneNumber: emergencyDetails.phoneNumber,
      phoneNumberWithCountryCode: emergencyDetails.phoneNumberWithCountryCode
    })

		if (this.bindAddress && this.kinContactAddressComponentRef) {
			this.kinContactAddressComponentRef.addressFormGroup.patchValue(
				data.relativeContactPerson?.address as AddressFormModel
			);
			this.kinContactAddressComponentRef.editFlag = !this.kinContactAddressComponentRef.editFlag;

			this.kinContactAddressComponentRef?.selectProvince?.reloadDataAPI();
			this.kinContactAddressComponentRef?.selectDistrict?.reloadDataAPI();
			this.kinContactAddressComponentRef?.selectSubDistrict?.reloadDataAPI();
			this.changeDetectorRef.detectChanges();
		}
		checkForFirstNameRequiredValidation(this.kinFormGroup.controls.firstName, this.kinFormGroup.controls.firstName_th);
	}

	onDeleteKinInfo(index: number) {
		if (this.locallyAddedContact[index].relationUlid) {
			this.locallyDeletedContact.push(this.locallyAddedContact[index].relationUlid);
		}
		this.locallyAddedContact.splice(index, 1);
		this.editIndex = -1;
		this.resetForm();
	}

	addNewForm(isEditMode?: boolean) {
		this.kinFormGroup.markAllAsTouched();
		this.kinFormGroup.updateValueAndValidity();
		if (this.kinFormGroup.invalid) {
			return;
		}
		const formValue = this.kinFormGroup.value as RelativeContactPersonFormModel;
		formValue.fullName =
			formValue.firstName &&
			getFullName(
				formValue.initialValue as string,
				formValue.firstName as string,
				formValue.middleName as string,
				formValue.lastName as string
			);
		formValue.fullName_th =
			formValue.firstName_th &&
			getFullName(
				formValue.initialValue_th as string,
				formValue.firstName_th as string,
				formValue.middleName_th as string,
				formValue.lastName_th as string
			);
		formValue.phoneNumberWithCountryCode = formValue.personalMobileNumber.phoneNumberWithCountryCode;
		if (this.bindAddress && this.kinContactAddressComponentRef) {
			const formData = new AddressFormModel();
			Object.assign(formData, this.kinContactAddressComponentRef.addressFormGroup.value as AddressFormModel);
			formValue.address = formData;
		}
		if (formValue.isPrimaryRelation) {
			const index = this.locallyAddedContact.findIndex(item => item.isPrimaryRelation);
			if (index > -1 && index !== this.editIndex) this.locallyAddedContact[index].isPrimaryRelation = false;
		}
		if (isEditMode) {
			this.locallyAddedContact.splice(this.editIndex, 1, formValue);
		} else {
			this.locallyAddedContact.push(formValue);
		}
		this.resetForm();
		this.onFirstNameBlur();
	}

	onFirstNameBlur() {
		checkForFirstNameRequiredValidation(this.kinFormGroup.controls.firstName, this.kinFormGroup.controls.firstName_th);
	}

	resetForm() {
		this.editIndex = -1;
		this.resetContactFlag = !this.resetContactFlag;
		this.kinFormGroup.reset();
		this.kinFormGroup.controls.personalMobileNumber.reset();
		if (this.kinContactAddressComponentRef.addressFormGroup) {
			this.kinContactAddressComponentRef.addressFormGroup.reset();
		}
		this.removeFirstNameValidation();
		this.setType();
	}

	emergencyContactFormValue: validatorFnType<FormGroup<PatientKinContactForm>> = () => ({
		group: this.kinFormGroup,
		fields: [
			"initialsId",
			"initialsIdTh",
			"firstName",
			"firstName_th",
			"middleName",
			"middleName_th",
			"lastName",
			"lastName_th",
			"relation",
			"note",
			"personalMobileNumber.phoneNumberWithCountryCode",
			"address.addressLine1"
		]
	});

	private removeFirstNameValidation() {
		if (this.locallyAddedContact?.length) {
			this.kinFormGroup.controls.firstName.removeValidators([Validators.required]);
			this.kinFormGroup.controls.firstName_th.removeValidators([Validators.required]);
			this.kinFormGroup.controls.firstName.updateValueAndValidity();
			this.kinFormGroup.controls.firstName_th.updateValueAndValidity();
		} else {
			this.onFirstNameBlur();
		}
	}
}
