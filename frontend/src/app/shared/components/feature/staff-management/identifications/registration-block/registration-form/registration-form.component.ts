import { AfterViewInit, ChangeDetectorRef, Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UploadDocumentEnum } from "@shared/enums/upload-file.enum";
import { isNullOrUndefined } from "@shared/functions";
import { addFile, removeFile } from "@shared/functions/file-pond-utility-fuction";
import { validatorFnType } from "@shared/models/computed-types/types";
import { StaffRegistrationForm, StaffRegistrationFormModel } from "@shared/models/forms/staff.form";
import { StaffRegistrationViewModel } from "@shared/models/view/staff.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { FormService } from "@shared/services/global-services/base/form.service";

@Component({
	selector: "app-registration-form",
	templateUrl: "./registration-form.component.html",
	styleUrls: ["./registration-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class RegistrationFormComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() isPopupView = false;
	@Input() isEditMode = false;
	@Input() registrationData: StaffRegistrationViewModel;

	locallyAddedStaffRegistration: StaffRegistrationFormModel[] = [];

	uploadDocumentEnum = UploadDocumentEnum;

	registrationFormGroup: FormGroup<StaffRegistrationForm>;

	imageReset: boolean = true;
	imageEdit: boolean = true;

	editIndex: number;
  deletedRegisterations: Array<string> = [];

	constructor(
		private fb: FormBuilder,
		private autocompleteService: AutocompleteService,
		private changeDetectorRef: ChangeDetectorRef,
		private formService: FormService
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
	}

	ngAfterViewInit() {
		this.changeDetectorRef.detectChanges();
	}

	initializeForm() {
		this.registrationFormGroup = this.fb.group<StaffRegistrationForm>(new StaffRegistrationForm());
		if (this.registrationData) {
			this.registrationFormGroup.patchValue(StaffRegistrationFormModel.mapFromViewModel(this.registrationData));
			this.registrationFormGroup.controls.addedRegistration.patchValue([]);
			this.formService.setInitialFormValue(this.registrationFormGroup.value);
		}
	}

	addNewForm(isEditMode?: boolean) {
		this.registrationFormGroup.markAllAsTouched();
		if (this.registrationFormGroup.invalid) {
			return;
		}
		const formData = new StaffRegistrationFormModel();
		Object.assign(formData, this.registrationFormGroup.value);
		formData.mapImages(formData.documents);
		if (isEditMode) {
			this.locallyAddedStaffRegistration.splice(this.editIndex, 1, formData);
		} else {
			this.locallyAddedStaffRegistration.push(formData);
		}
		this.resetForm();
		this.imageReset = !this.imageReset;
	}

	editClickHandler(data: {
		index: number | null;
		registration: StaffRegistrationViewModel | StaffRegistrationFormModel;
	}) {
		this.editIndex = data.index as number;
		const local = data.registration as StaffRegistrationFormModel;
		this.registrationFormGroup.patchValue(local);
		this.registrationFormGroup.controls.idUlid.patchValue(local.idUlid as string);
		this.registrationFormGroup.controls.addedRegistration.patchValue([]);
		this.imageEdit = !this.imageEdit;
	}

	deleteClickHandler(data: {
		index: number | null;
		registration: StaffRegistrationViewModel | StaffRegistrationFormModel;
	}) {
    if (this.locallyAddedStaffRegistration[data.index as number] && !isNullOrUndefined(this.locallyAddedStaffRegistration[data.index as number].idUlid)) {
			const iId = this.locallyAddedStaffRegistration[data.index as number].idUlid;
      
      if(!iId) return;
      
      this.deletedRegisterations.push((iId));
		}
		this.locallyAddedStaffRegistration.splice(data.index as number, 1);
	}

	fileRemoved(imageId: string) {
		removeFile(
			imageId,
			this.registrationFormGroup.controls.deletedRegistration,
			this.registrationFormGroup.controls.documents,
			this.registrationFormGroup.controls.addedRegistration
		);
	}

	fileProcessed(data: { serverId: string; data: any }) {
		addFile(data.serverId, this.registrationFormGroup.controls.addedRegistration);
	}

	resetForm() {
		this.editIndex = -1;
		this.registrationFormGroup.reset();
	}

	registrationFormValue: validatorFnType<FormGroup<StaffRegistrationForm>> = () => ({
		group: this.registrationFormGroup,
		fields: ["documents", "number", "title"]
	});
}
