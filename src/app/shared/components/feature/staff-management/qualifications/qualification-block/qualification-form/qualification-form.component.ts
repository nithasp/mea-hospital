import { AfterViewInit, ChangeDetectorRef, Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { YEAR_FORMAT } from "@shared/constants/date-time";
import { formatDate, getCurrentDateTime } from "@shared/functions/date.functions";
import { isNullOrUndefined } from "@shared/functions/utility.functions";
import { validatorFnType } from "@shared/models/computed-types/types";
import { QualificationForm, QualificationFormModel } from "@shared/models/forms/qualification.form";
import { QualificationViewModel } from "@shared/models/view/qualification.view";
import { FormService } from "@shared/services/global-services/base/form.service";

@Component({
	selector: "app-qualification-form",
	templateUrl: "./qualification-form.component.html",
	styleUrls: ["./qualification-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class QualificationFormComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() isPopupView = false;
	@Input() isEducationalTable = false;
	@Input() showAddMoreOption = false;
	@Input() qualificationData: QualificationViewModel;
	@Input() companyId: string | null;
	@Input() staffId: string | null;

	todayDate = getCurrentDateTime();
	locallyAddedQualifications: Array<QualificationFormModel> = [];
	deletedQualifications: Array<number> = [];

	qualificationFormGroup: FormGroup<QualificationForm>;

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
		this.qualificationFormGroup = this.fb.group<QualificationForm>(new QualificationForm());
		if (!this.showAddMoreOption && this.qualificationData) {
			this.qualificationFormGroup.patchValue(QualificationFormModel.mapFromViewModel(this.qualificationData));
			this.formService.setInitialFormValue(this.qualificationFormGroup.value);
		}
	}

	addNewForm(isEditMode?: boolean) {
		this.qualificationFormGroup.markAllAsTouched();
		if (this.qualificationFormGroup.invalid) {
			return;
		}
		const formData = this.qualificationFormGroup.value as QualificationFormModel;
		formData.passingYear = formData.passingYear ? formatDate(formData.passingYear, YEAR_FORMAT) : null;
		if (isEditMode) {
			this.locallyAddedQualifications.splice(this.editIndex, 1, formData);
		} else {
			this.locallyAddedQualifications.push(formData);
		}
		this.resetForm();
	}

	editClickHandler(data: {
		index: number | null;
		qualification: QualificationViewModel | QualificationFormModel | null;
	}) {
		this.editIndex = data.index as number;
		this.qualificationFormGroup.patchValue(data.qualification as QualificationFormModel);
	}

	deleteClickHandler(index: number) {
		if (this.locallyAddedQualifications[index] && !isNullOrUndefined(this.locallyAddedQualifications[index].idInt)) {
			this.deletedQualifications.push(this.locallyAddedQualifications[index].idInt as number);
		}
		this.locallyAddedQualifications.splice(index, 1);
	}

	resetForm() {
		this.editIndex = -1;
		this.qualificationFormGroup.reset();
	}

	qualificationFormValue: validatorFnType<FormGroup<QualificationForm>> = () => ({
		group: this.qualificationFormGroup,
		fields: ["passingYear", "field", "degree", "institutionName"]
	});
}
