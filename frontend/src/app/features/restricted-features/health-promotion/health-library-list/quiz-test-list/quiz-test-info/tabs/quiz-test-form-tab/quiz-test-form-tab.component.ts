import { QuizTestQuestionTabForm } from "src/app/features/restricted-features/health-promotion/core/models/forms/quiz-test-tab.form";

import { Component, EventEmitter, Input, Output } from "@angular/core";
import { FormArray, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-quiz-test-form-tab",
	templateUrl: "./quiz-test-form-tab.component.html",
	styleUrls: ["./quiz-test-form-tab.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class QuizTestFormTabComponent extends BaseComponent {
	@Input() isViewMode: boolean;
	@Input() quizTestQuestionForm: FormGroup;
	@Input() quizTestItems: FormArray<FormGroup<QuizTestQuestionTabForm>>;
	@Output() addMoreQuestionItem = new EventEmitter();
	@Output() selectedCorrectChoice: EventEmitter<{ index1: number; index2: number }> = new EventEmitter<{
		index1: number;
		index2: number;
	}>();
	constructor(private translocoService: TranslocoService) {
		super();
	}

	dataRatio = [
		{
			value: "",
			label: "ข้อนี้ถูก",
			checked: false
		}
	];
	handleAddMoreQuestion() {
		this.addMoreQuestionItem.emit();
	}

	handleSelectedCorrectChoice(value: boolean, index1: number, index2: number) {
		this.selectedCorrectChoice.emit({ index1, index2 });
	}
	handleRemoveQuestion(index: number) {
		this.quizTestItems.removeAt(index);
	}
}
