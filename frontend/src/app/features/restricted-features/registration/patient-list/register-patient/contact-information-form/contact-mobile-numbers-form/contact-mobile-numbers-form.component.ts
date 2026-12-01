import { forkJoin } from "rxjs";
import { Country } from "ngx-mat-intl-tel-input/lib/model/country.model";

import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ContactTypeEnum } from "@shared/enums/contact-type.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { PhoneTypeEnum } from "@shared/enums/phone-type.enum";
import { validatorFnType } from "@shared/models/computed-types/types";
import {
	PatientContactInfoMobileForm,
	PatientContactInfoMobileFormModel
} from "@shared/models/forms/contact-person.form";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { PatientContactNumbersViewModel } from "@shared/models/view/patient.view";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-contact-mobile-numbers-form",
	templateUrl: "./contact-mobile-numbers-form.component.html",
	styleUrls: ["./contact-mobile-numbers-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class ContactMobileNumbersFormComponent extends BaseComponent implements OnInit {
	@Input() showAddMoreOption = true;
	@Input() isEditMode = false;
	@Input() isV2 = false;
	@Input() phoneTypesV2: any;
	@Input() addedPatientMobileNumbers: PatientContactNumbersViewModel[] | undefined = [];
	@Output() addedDatas: EventEmitter<any> = new EventEmitter<any>();
	@Output() deleteClickedv2: EventEmitter<any> = new EventEmitter<any>();

	editIndex: number;
	defaultContactType: number;
	phoneNumberReset = false;
	contactTypes: Array<IMasterData> = [];
	phoneTypes: Array<IMasterData> = [];
	contactInfoForm: FormGroup<PatientContactInfoMobileForm>;
	masterDataEnum = MasterDataEnum;
	locallyAddedMobileNumbers: PatientContactInfoMobileFormModel[] |any[] = [];
	locallyDeletedMobileNumbers: string[] = [];

	constructor(private formBuilder: FormBuilder, private masterDataService: MasterDataService) {
		super();
	}

	ngOnInit() {
		this.initForm();
		this.setLocallyAddedNumbers();
		this.getRecordTypes();
	}

	getRecordTypes() {
		forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.CONTACT_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.PHONE_TYPES)
		])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([contactTypes, phoneTypes]) => {
					this.contactTypes = contactTypes?.items;
					this.phoneTypes = phoneTypes?.items;
					this.setDefaultTypes();
				}
			});
	}

	setDefaultTypes() {
		this.defaultContactType = this.contactTypes.find(type => type.label === ContactTypeEnum.PERSONAL)?.idInt as number;
		const mobileType = this.phoneTypes.find(type => type.label === PhoneTypeEnum.MOBILE);
		if(!this.isV2) this.contactInfoForm.controls.phoneType.patchValue(mobileType?.idInt as number);
		if(!this.isV2) this.contactInfoForm.controls.phoneTypeLabel.patchValue(mobileType?.label as string);
	}

	setLocallyAddedNumbers() {
		if (this.addedPatientMobileNumbers?.length) {
			this.locallyAddedMobileNumbers = this.addedPatientMobileNumbers.map(item =>
				PatientContactInfoMobileFormModel.mapFromViewModel(item)
			);
		}
	}

	initForm() {
		this.contactInfoForm = this.formBuilder.group(new PatientContactInfoMobileForm());
	}

	addNewForm(isEditMode?: boolean) {
		this.contactInfoForm.markAllAsTouched();
		this.contactInfoForm.updateValueAndValidity();
		if (this.contactInfoForm.invalid) {
			return;
		}
		const formValue = this.contactInfoForm.value as PatientContactInfoMobileFormModel;
		if (formValue.isPriorityContact) {
			const index = this.locallyAddedMobileNumbers.findIndex(item => item.isPriorityContact);
			if (index > -1 && index !== this.editIndex) {
				this.locallyAddedMobileNumbers[index].isPriorityContact = false;
			}
		}
		formValue.contactType = this.defaultContactType;
		if (isEditMode) {
			this.locallyAddedMobileNumbers.splice(this.editIndex, 1, formValue);
		} else {
			this.locallyAddedMobileNumbers.push(formValue);
		}
		this.addedDatas.emit(this.locallyAddedMobileNumbers);
		this.resetForm();
	}

	resetForm() {
		this.editIndex = -1;
		this.phoneNumberReset = !this.phoneNumberReset;
		this.contactInfoForm.reset();
		this.setDefaultTypes();
	}

	deleteClickHandler(index: number) {
		if (this.locallyAddedMobileNumbers[index].idInt) {
			this.locallyDeletedMobileNumbers.push(this.locallyAddedMobileNumbers[index].idInt as string);
		}
		this.locallyAddedMobileNumbers.splice(index, 1);
		this.editIndex = -1;
		this.addedDatas.emit(this.locallyAddedMobileNumbers);
		this.resetForm();
	}

	deleteClickHandlerV2(index:number){
		this.deleteClickedv2.emit(this.locallyAddedMobileNumbers[index].id);
		this.deleteClickHandler(index);
	}

	editClickHandler(data: { index: number | null; data: any }) {
		this.editIndex = data.index as number;
		const formData = data.data as PatientContactInfoMobileFormModel;
		this.contactInfoForm.patchValue(formData);
		if (!formData.phoneWithCountryCode) {
			this.phoneNumberReset = !this.phoneNumberReset;
		}
	}

	onCountryChanged(country: Country) {
		this.contactInfoForm.controls.countryCode.patchValue(country.dialCode);
	}

	validatorConfig: validatorFnType<FormGroup<PatientContactInfoMobileForm>> = () => ({
		group: this.contactInfoForm,
		fields: ["phoneNumber", "phoneNumberExtension", "phoneWithCountryCode", "isPriorityContact", "phoneType"]
	});

	onPhoneTypeSelected(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any> | any) {
		this.isV2 ? this.contactInfoForm.controls.phoneTypeLabel.patchValue(data?.value) :
		this.contactInfoForm.controls.phoneTypeLabel.patchValue((data as AutoCompleteOption<any>)?.value as string);
	}
}
