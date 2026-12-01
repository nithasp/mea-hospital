import { IAllScore } from "src/app/features/restricted-features/health-promotion/core/interfaces/http/IHealthLibrary";
import { QuizTestQuestionTabForm } from "src/app/features/restricted-features/health-promotion/core/models/forms/quiz-test-tab.form";
import {
	RubricForm,
	RubricFormModel
} from "src/app/features/restricted-features/health-promotion/core/models/forms/rubric.form";

import { Component, Inject, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

@Component({
	selector: "app-rubric-form-modal",
	templateUrl: "./rubric-form-modal.component.html",
	styleUrls: ["./rubric-form-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class RubricFormModalComponent extends BaseComponent implements OnInit {
	rubricForm: FormGroup<RubricForm>;
	rubricDetail = this.data.rubricDetail;
	isViewMode = this.data.isViewMode;

	constructor(
		private fb: FormBuilder,
		private matDialogRef: MatDialogRef<RubricFormModalComponent>,
		private utilityService: UtilityService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			quizTestItems: FormArray<FormGroup<QuizTestQuestionTabForm>>;
			rubricDetail: IAllScore;
			isViewMode: boolean;
		}
	) {
		super();
	}

	ngOnInit() {
		this.rubricForm = this.fb.group<RubricForm>(new RubricForm());
		if (this.rubricDetail) {
			this.rubricForm.patchValue(RubricFormModel.mapFromViewModel(this.rubricDetail));
		}
	}

	handleClickSave() {
		this.rubricForm.markAllAsTouched();
		if (this.rubricForm.invalid) {
			this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกข้อมูลให้ครบถ้วน");
			return;
		}
		if (this.rubricForm.controls.amount.value) {
			if (this.rubricForm.controls.amount.value > this.data.quizTestItems.controls.length) {
				this.utilityService.displayErrorSnackbarWithMessage(
					"จำนวนข้อที่ตอบถูกอย่างน้อย ไม่สามารถเกินจำนวนของแบบทดสอบทั้งหมดได้"
				);
				return;
			}
		}

		const payload = this.rubricForm.getRawValue();

		this.matDialogRef.close({ data: payload });
	}
}
