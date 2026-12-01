import { Country } from "ngx-mat-intl-tel-input/lib/model/country.model";

import { AfterViewInit, ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ContactInformationTypeEnum } from "@shared/enums/contact-information-type.enum";
import { ContactTypeEnum } from "@shared/enums/contact-type.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { validatorFnType } from "@shared/models/computed-types/types";
import { CertificateFormModel } from "@shared/models/forms/certificate.form";
import { StaffContactPersonForm, StaffContactPersonFormModel } from "@shared/models/forms/contact-person.form";
import { ContactTypeForm, ContactTypeFormModel } from "@shared/models/forms/contact-type.form";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { CertificateViewModel } from "@shared/models/view/certificate.view";
import { StaffContactPersonViewModel } from "@shared/models/view/contact-person.view";
import { ContactTypeViewModel } from "@shared/models/view/contact-type.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { FormService } from "@shared/services/global-services/base/form.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-staff-contact-info-form",
	templateUrl: "./staff-contact-info-form.component.html",
	styleUrls: ["./staff-contact-info-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class StaffContactInfoFormComponent extends BaseComponent implements OnInit, OnChanges, AfterViewInit {
	@Input() isPopupView = false;
	@Input() staffContactData?: StaffContactPersonViewModel;

	staffContactFormGroup: FormGroup<StaffContactPersonForm>;
	locallyAddedContacts: ContactTypeFormModel[] = [];
	locallyAddedSocialMedia: ContactTypeFormModel[] = [];

	contactInformationTypeEnum = ContactInformationTypeEnum;

	resetContactFlag = false;

	contactTypes: Array<IMasterData> = [];

	isEditingContact: boolean = false;
	isEditingSocialMedia: boolean = false;

	editContactIndex: number;
	editSocialIndex: number;

	masterDataEnum = MasterDataEnum;

	constructor(
		private fb: FormBuilder,
		private autocompleteService: AutocompleteService,
		private masterDataService: MasterDataService,
		private formService: FormService,
		private changeDetectorRef: ChangeDetectorRef
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
		// this.setContactValidation();
		this.getContactType();
		this.initializeLocalData();
	}

	ngAfterViewInit() {
		this.changeDetectorRef.detectChanges();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["staffContactData"] && !changes["staffContactData"].firstChange) {
			this.initializeForm();
			this.getContactType();
			this.initializeLocalData();
		}
	}

	getContactType() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.CONTACT_TYPES)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: value => {
					this.contactTypes = value.items;
					this.setTypes();
				}
			});
	}

	initializeForm() {
		this.staffContactFormGroup = this.fb.group<StaffContactPersonForm>(new StaffContactPersonForm());
		if (this.staffContactData) {
			this.staffContactFormGroup.patchValue(StaffContactPersonFormModel.mapFromViewModel(this.staffContactData));
			this.resetContactForm();
			this.resetSocialMediaForm();
			this.formService.setInitialFormValue(this.staffContactFormGroup.value);
		}
	}

	addContact(isEditMode?: boolean) {
		this.staffContactFormGroup.controls.contactNumber.markAllAsTouched();
		if (this.staffContactFormGroup.controls.contactNumber.invalid) {
			return;
		}
		const formData = new ContactTypeFormModel();
		Object.assign(formData, this.staffContactFormGroup.controls.contactNumber.value);
		if (isEditMode) {
			this.locallyAddedContacts.splice(this.editContactIndex, 1, formData);
		} else {
			this.locallyAddedContacts.push(formData);
		}
		this.resetContactForm();
		// this.staffContactData ? this.setContactValidation() : null;
		this.isEditingContact = false;
		this.resetContactFlag = !this.resetContactFlag;
		this.setTypes();
	}

	addSocialMedia(isEditMode?: boolean) {
		this.staffContactFormGroup.controls.personalSocialMedia.markAllAsTouched();
		if (this.staffContactFormGroup.controls.personalSocialMedia.invalid) {
			return;
		}
		if (isEditMode) {
			this.locallyAddedSocialMedia.splice(
				this.editSocialIndex,
				1,
				this.staffContactFormGroup.controls.personalSocialMedia.value as ContactTypeFormModel
			);
		} else {
			this.locallyAddedSocialMedia.push(
				this.staffContactFormGroup.controls.personalSocialMedia.value as ContactTypeFormModel
			);
		}
		this.resetSocialMediaForm();
		// this.staffContactData ? this.setSocialMediaValidation() : null;
		this.isEditingSocialMedia = false;
		this.setTypes();
	}

	setCountryCodeForPhoneNumber(selectedCountry: Country) {
		this.staffContactFormGroup.controls.contactNumber.patchValue({
			phoneNumberCountryCode: selectedCountry.dialCode
		});
	}

	setContactValidation() {
		this.staffContactFormGroup.controls.contactNumber.controls.phoneTypeId.addValidators([Validators.required]);
		this.staffContactFormGroup.controls.contactNumber.controls.phoneNumberWithCountryCode.addValidators([
			Validators.required
		]);
		this.setSocialMediaValidation();
	}

	setSocialMediaValidation() {
		this.staffContactFormGroup.controls.personalSocialMedia.controls.socialMediaTypeId.addValidators([
			Validators.required
		]);
		this.staffContactFormGroup.controls.personalSocialMedia.controls.id.addValidators([Validators.required]);
	}

	resetContactForm() {
		this.editContactIndex = -1;
		this.staffContactFormGroup.controls.contactNumber.reset();
	}

	resetSocialMediaForm() {
		this.editSocialIndex = -1;
		this.staffContactFormGroup.controls.personalSocialMedia.reset();
	}

	selectedPhoneTypeHandler(type: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (!Array.isArray(type)) {
			this.staffContactFormGroup.controls.contactNumber.controls.phoneTypeLabel.patchValue(type.value as string);
		}
	}

	editClickHandler(data: { index: number | null; certificate: CertificateViewModel | CertificateFormModel | null }) {
		this.locallyAddedContacts.splice(data.index as number, 1);
		this.staffContactFormGroup.patchValue(data.certificate as CertificateFormModel);
	}

	deleteClickHandler(index: number) {
		this.locallyAddedContacts.splice(index, 1);
	}

	initializeLocalData() {
		if (this.staffContactData) {
			this.locallyAddedContacts = this.staffContactData.phoneNumbers.map(item =>
				ContactTypeFormModel.mapFromViewModel(item)
			);
			this.locallyAddedSocialMedia = this.staffContactData.socialMediaDetails.map(item =>
				ContactTypeFormModel.mapFromViewModel(item)
			);
		}
	}

	editContact(contact: { index: number; data: ContactTypeFormModel | ContactTypeViewModel }) {
		this.editContactIndex = contact.index as number;
		this.staffContactFormGroup.controls.contactNumber.patchValue(contact.data as ContactTypeFormModel);
		if (this.isPopupView) {
			this.isEditingContact = true;
		}
	}

	setSocialMediaTypeHandler(socialType: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (!Array.isArray(socialType)) {
			this.staffContactFormGroup.controls.personalSocialMedia.controls.socialMediaTypeLabel.patchValue(
				socialType.value as string
			);
		}
	}

	editSocial(social: { index: number; data: ContactTypeFormModel | ContactTypeViewModel }) {
		this.editSocialIndex = social.index as number;
		this.staffContactFormGroup.controls.personalSocialMedia.patchValue(social.data as ContactTypeFormModel);
		if (this.isPopupView) {
			this.isEditingSocialMedia = true;
		}
	}

	deleteContact(contact: { index: number; data: ContactTypeFormModel | ContactTypeViewModel }) {
		if (this.isPopupView || this.staffContactData) {
			this.staffContactFormGroup.controls.deletedPhoneNumbers.value?.push(contact.data.idInt as number);
		}
		this.locallyAddedContacts.splice(contact.index as number, 1);
	}

	deleteSocial(social: { index: number; data: ContactTypeFormModel | ContactTypeViewModel }) {
		if (this.isPopupView || this.staffContactData) {
			this.staffContactFormGroup.controls.deletedSocialMedia.value?.push(social.data.idInt as number);
		}
		this.locallyAddedSocialMedia.splice(social.index as number, 1);
	}

	private setTypes() {
		if (this.contactTypes?.length) {
			const personalTypeId = this.contactTypes.find(type => type.label === ContactTypeEnum.PERSONAL)?.idInt;
			this.setContactTypeId(this.staffContactFormGroup.controls.contactNumber, personalTypeId);
			this.setContactTypeId(this.staffContactFormGroup.controls.personalSocialMedia, personalTypeId);
		}
	}

	private setContactTypeId(group: FormGroup<ContactTypeForm>, contactTypeId: number | undefined) {
		if (!group.controls.contactTypeId.value && contactTypeId) {
			group.patchValue({ contactTypeId: contactTypeId });
		}
	}

	socialMediaFormValue: validatorFnType<FormGroup<ContactTypeForm>> = () => ({
		group: this.staffContactFormGroup.controls.personalSocialMedia,
		fields: ["socialMediaTypeId", "id"]
	});

	contactFormValue: validatorFnType<FormGroup<ContactTypeForm>> = () => ({
		group: this.staffContactFormGroup.controls.contactNumber,
		fields: ["phoneTypeId", "phoneNumberWithCountryCode", "phoneNumberExtension"]
	});
}
