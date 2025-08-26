import { QuizTestQuestionTabForm } from "src/app/features/restricted-features/health-promotion/core/models/forms/quiz-test-tab.form";

import { Component, Input } from "@angular/core";
import { FormArray, FormGroup } from "@angular/forms";

@Component({
	selector: "app-quiz-test-form-tab-view",
	templateUrl: "./quiz-test-form-tab-view.component.html",
	styleUrls: ["./quiz-test-form-tab-view.component.scss"]
})
export class QuizTestFormTabViewComponent {
	@Input() quizTestQuestionForm: FormGroup;
	@Input() quizTestItems: FormArray<FormGroup<QuizTestQuestionTabForm>>;
}
