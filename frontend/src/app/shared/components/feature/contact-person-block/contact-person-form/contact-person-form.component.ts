import { Country } from "ngx-mat-intl-tel-input/lib/model/country.model";

import { Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { validatorFnType } from "@shared/models/computed-types/types";
import { ContactPersonForm, ContactPersonFormModel } from "@shared/models/forms/contact-person.form";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { ContactPersonViewModel } from "@shared/models/view/contact-person.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { FormService } from "@shared/services/global-services/base/form.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-contact-person-form",
	templateUrl: "./contact-person-form.component.html",
	styleUrls: ["./contact-person-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class ContactPersonFormComponent extends BaseComponent implements OnInit {
	@Input() showAddMoreOption = false;
	@Input() contactPersonData: ContactPersonViewModel;

	resetContactFlag = false;
	locallyAddedContactPersons: Array<ContactPersonFormModel> = [];
	contactPersonForm: FormGroup<ContactPersonForm>;

	editIndex: number;
	masterDataEnum = MasterDataEnum;

	constructor(
		private fb: FormBuilder,
		private masterDataService: MasterDataService,
		private autocompleteService: AutocompleteService,
		private formService: FormService
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
	}

	initializeForm() {
		this.contactPersonForm = this.fb.group<ContactPersonForm>(new ContactPersonForm());
		if (!this.showAddMoreOption && this.contactPersonData) {
			this.contactPersonForm.patchValue(ContactPersonFormModel.mapFromViewModel(this.contactPersonData));
			this.formService.setInitialFormValue(this.contactPersonForm.value);
		}
	}

	addNewForm(isEditMode?: boolean) {
		this.contactPersonForm.markAllAsTouched();
		if (this.contactPersonForm.invalid) {
			return;
		}
		const formData = new ContactPersonFormModel();
		Object.assign(formData, this.contactPersonForm.value as ContactPersonFormModel);
		if (isEditMode) {
			this.locallyAddedContactPersons.splice(this.editIndex, 1, formData);
		} else {
			this.locallyAddedContactPersons.push(formData);
		}
		this.resetForm();
	}

	editContactPerson(contactPerson: ContactPersonFormModel, i: number) {
		this.editIndex = i;
		this.contactPersonForm.patchValue(contactPerson);
	}

	resetForm() {
		this.editIndex = -1;
		this.resetContactFlag = !this.resetContactFlag;
		this.contactPersonForm.reset();
	}

	setCountryCodeForMobileNumber(selectedCountry: Country) {
		this.contactPersonForm.controls.mobileNumberCountryCode.patchValue(selectedCountry.dialCode);
	}

	setCountryCodeForPhoneNumber(selectedCountry: Country) {
		this.contactPersonForm.controls.phoneNumberCountryCode.patchValue(selectedCountry.dialCode);
	}

	removeContactPerson(contactPerson: ContactPersonFormModel, i: number) {
		this.locallyAddedContactPersons.splice(i, 1);
		this.editIndex = -1;
		this.resetForm();
	}

	onInitialsChanged(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (data) {
			this.contactPersonForm.patchValue({
				initialValue: (data as AutoCompleteOption<IMasterData>).value as string
			});
		}
	}

	contactPersonFormValue: validatorFnType<FormGroup<ContactPersonForm>> = () => ({
		group: this.contactPersonForm,
		fields: [
			"initial",
			"firstName",
			"lastName",
			"role",
			"employeeId",
			"mobileNumberWithCountryCode",
			"phoneNumberWithCountryCode",
			"email",
			"socialMediaId",
			"fax"
		]
	});
}
