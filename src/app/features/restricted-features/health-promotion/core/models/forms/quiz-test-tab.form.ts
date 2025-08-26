import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import { IQuizTitle } from "../../interfaces/http/IClassRoom";
import { IQuizTestAnswer } from "../../interfaces/http/IHealthLibrary";

interface IQuizTestQuestionTabForm {
	id: FormControl<number | null> | number | null;
	question: FormControl<string | null> | string | null;
	quiz_answer: FormArray<FormGroup<QuizTestAnswerTabForm>> | QuizTestAnswerTabFormModel[] | null;
}

interface IQuizTestAnswerTabForm {
	id: FormControl<number | null> | number | null;
	answer: FormControl<string | null> | string | null;
	is_correct: FormControl<boolean | null> | boolean | null;
}

export class QuizTestQuestionTabForm implements IQuizTestQuestionTabForm {
	id = new FormControl<number | null>(null);
	question = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	quiz_answer = new FormArray<FormGroup<QuizTestAnswerTabForm>>([]);
}

export class QuizTestAnswerTabForm implements IQuizTestAnswerTabForm {
	id = new FormControl<number | null>(null);
	answer = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	is_correct = new FormControl<boolean | null>(false);
}

export class QuizTestQuestionTabFormModel implements IQuizTestQuestionTabForm {
	id: number;
	question: string;
	quiz_answer: IQuizTestAnswer[];
	static mapFromViewModel(viewData: IQuizTitle): QuizTestQuestionTabFormModel {
		const formData = new QuizTestQuestionTabFormModel();
		formData.id = viewData.id;
		formData.question = viewData.question;
		formData.quiz_answer = viewData.quiz_answer;
		return formData;
	}
}

export class QuizTestAnswerTabFormModel implements IQuizTestAnswerTabForm {
	id: number;
	answer: string;
	is_correct: boolean;
	static mapFromViewModel(viewData: IQuizTestAnswer): QuizTestAnswerTabFormModel {
		const formData = new QuizTestAnswerTabFormModel();
		formData.id = viewData.id;
		formData.answer = viewData.answer;
		formData.is_correct = viewData.is_correct;
		return formData;
	}
}
