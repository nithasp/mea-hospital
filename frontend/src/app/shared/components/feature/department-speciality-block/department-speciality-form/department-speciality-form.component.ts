import { AfterViewInit, ChangeDetectorRef, Component, Input, OnInit } from "@angular/core";
import { AbstractControl, FormBuilder, FormControl, FormGroup, ValidationErrors, ValidatorFn } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DepartmentSpecialityEntityEnum } from "@shared/enums/department-speciality-entity-enum";
import { FormControlErrorEnum } from "@shared/enums/form-control-error.enum";
import { validatorFnType } from "@shared/models/computed-types/types";
import { SpecialityForm, SpecialityFormModel } from "@shared/models/forms/department.form";
import { SpecialityViewModel } from "@shared/models/view/department.view";
import { FormService } from "@shared/services/global-services/base/form.service";

@Component({
	selector: "app-department-speciality-form",
	templateUrl: "./department-speciality-form.component.html",
	styleUrls: ["./department-speciality-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class DepartmentSpecialityFormComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() showAddMoreOption = false;
	@Input() specialityData: SpecialityViewModel;
	@Input() savedSpecialities: SpecialityViewModel[] = [];

	department = DepartmentSpecialityEntityEnum;

	locallyAddedSpecialities: Array<SpecialityFormModel> = [];
	specialityFormGroup: FormGroup<SpecialityForm>;

	editIndex: number;

	constructor(private fb: FormBuilder, private changeDetectorRef: ChangeDetectorRef, private formService: FormService) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
	}

	ngAfterViewInit() {
		this.changeDetectorRef.detectChanges();
	}

	initializeForm() {
		this.specialityFormGroup = this.fb.group<SpecialityForm>(new SpecialityForm());
		if (!this.showAddMoreOption && this.specialityData) {
			this.specialityFormGroup.patchValue(SpecialityFormModel.mapFromViewModel(this.specialityData));
			this.formService.setInitialFormValue(this.specialityFormGroup.value);
		}
		this.setTitleValidator();
	}

	addNewForm(isEditMode?: boolean) {
		this.specialityFormGroup.markAllAsTouched();
		if (this.specialityFormGroup.invalid) {
			return;
		}
		if (isEditMode) {
			this.locallyAddedSpecialities.splice(this.editIndex, 1, this.specialityFormGroup.value as SpecialityFormModel);
		} else {
			this.locallyAddedSpecialities.push(this.specialityFormGroup.value as SpecialityFormModel);
		}
		this.resetForm();
	}

	resetForm() {
		this.editIndex = -1;
		this.specialityFormGroup.reset();
	}

	editClickHandler(data: { index: number | null; speciality: SpecialityViewModel | SpecialityFormModel | null }) {
		this.editIndex = data.index as number;
		this.specialityFormGroup.patchValue(data.speciality as SpecialityFormModel);
	}

	deleteClickHandler(data: { index: number | null; speciality: SpecialityViewModel | SpecialityFormModel | null }) {
		this.locallyAddedSpecialities.splice(data.index as number, 1);
		this.editIndex = -1;
		this.resetForm();
	}

	titleValidatorFn(): ValidatorFn {
		return (control: AbstractControl): ValidationErrors | null => {
			const formControl = control as FormControl;
			const hasError = [...this.savedSpecialities, ...this.locallyAddedSpecialities].some((item, index) => {
				const initialFormValue = this.formService.getInitialFormValue();
				return initialFormValue?.title !== formControl.value
					? item.title === formControl.value && index !== this.editIndex
					: false;
			});
			return hasError ? { [FormControlErrorEnum.DUPLICATE]: true } : null;
		};
	}

	setTitleValidator() {
		this.specialityFormGroup.controls.title.addValidators(this.titleValidatorFn());
	}

	specialityFormValue: validatorFnType<FormGroup<SpecialityForm>> = () => ({
		group: this.specialityFormGroup,
		fields: ["title", "description"]
	});
}
