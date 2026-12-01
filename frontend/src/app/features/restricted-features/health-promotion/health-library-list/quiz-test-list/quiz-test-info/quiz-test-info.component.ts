import { finalize } from "rxjs";

import { Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ArticleTypeEnum } from "@shared/enums/articleType.enum";
import { QuizTestTabEnum } from "@shared/enums/health-library.enum";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IQuizTitle } from "../../../core/interfaces/http/IClassRoom";
import { IAllScore } from "../../../core/interfaces/http/IHealthLibrary";
import { IStatus } from "../../../core/interfaces/http/IStatus";
import { QuizTestDetailForm, QuizTestDetailFormModel } from "../../../core/models/forms/quiz-test-detail.form";
import {
	QuizTestAnswerTabForm,
	QuizTestAnswerTabFormModel,
	QuizTestQuestionTabForm
} from "../../../core/models/forms/quiz-test-tab.form";
import { QuizTestPayload } from "../../../core/models/payloads/quiz-test.payload";
import { HealthCareWrapperService } from "../../../core/services/wrapper/health-care-wrapper.service";

@Component({
	selector: "app-quiz-test-info",
	templateUrl: "./quiz-test-info.component.html",
	styleUrls: ["./quiz-test-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class QuizTestInfoComponent extends BaseComponent implements OnInit {
	@ViewChild("action") action: TemplateRef<any>;
	quizTestQuestionForm: FormGroup;
	quizTestDetailForm: FormGroup<QuizTestDetailForm>;
	statusOptions: AutoCompleteOption<IStatus>[] = [];
	isProcessing = false;
	isViewMode: boolean = false;
	isEditMode: boolean = false;
	isCreateMode: boolean = false;
	isLoading: boolean = false;
	quizTestTabEnum = QuizTestTabEnum;
	activeTab: QuizTestTabEnum = QuizTestTabEnum.DETAIL;
	listTab: any[] = [];
	rubricList: IAllScore[] = [];
	quizTitleList: IQuizTitle[] = [];
	classRoomId: string | null = null;

  isDisabledDateAndTime: any = false;

	constructor(
		private router: Router,
		private route: ActivatedRoute,
		private healthCareWrapperService: HealthCareWrapperService,
		private fb: FormBuilder,
		private utilityService: UtilityService
	) {
		super();
		this.quizTestQuestionForm = this.fb.group({
			items: this.fb.array<QuizTestQuestionTabForm>([]) // Initialize an empty FormArray
		});
		this.quizTestDetailForm = this.fb.group<QuizTestDetailForm>(new QuizTestDetailForm());
	}

	ngOnInit() {
		this.handleRouteData();
		this.handleParams();
		this.getStatusList();
		this.getClassRoomDetail();
		this.listTab = [
			{
				key: QuizTestTabEnum.DETAIL,
				name: "Detail"
			},
			{
				key: QuizTestTabEnum.QUIZ_TEST,
				name: "Quiz Test"
			}
		];
		this.observeForItemQuizTestChanged();
		if (this.isCreateMode) {
			this.addMoreQuestionItem();
		}
	}

	observeForItemQuizTestChanged() {
		this.quizTestItems.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			if (!this.quizTestItems.invalid) {
				this.quizTitleList = value;
				this.quizTestDetailForm.controls.number_of_tests.patchValue(value.length);
			}
		});
	}

	getStatusList() {
		this.healthCareWrapperService.getStatusList().pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.statusOptions = response;
			}
		});
	}

	handleRouteData() {
		this.isViewMode = this.route.snapshot.data["isViewMode"];
		this.isEditMode = this.route.snapshot.data["isEditMode"];
		this.isCreateMode = this.route.snapshot.data["isCreateMode"];
	}

	handleParams() {
		this.classRoomId = this.route.snapshot.paramMap.get("classRoomId") || null;
	}

	getClassRoomDetail() {
		if (this.classRoomId) {
			this.healthCareWrapperService
				.getClassRoomDetail(this.classRoomId)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
            
						this.quizTestDetailForm.patchValue(QuizTestDetailFormModel.mapFromViewModel(response as any));
						this.rubricList = response.scores;
						response.quiz_title.forEach((e, i) => {
							const item = this.fb.group<QuizTestQuestionTabForm>(new QuizTestQuestionTabForm());
							item.controls.question.patchValue(e.question);
							e.quiz_answer.forEach(e2 => {
								const answer = this.fb.group(QuizTestAnswerTabFormModel.mapFromViewModel(e2));
								item.controls.quiz_answer.push(answer as any);
							});
							this.quizTestItems.push(item);
						});

            this.isDisabledDateAndTime = this.quizTestDetailForm.controls.flag.value;
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}

	handleClickTab(key: QuizTestTabEnum) {
		this.activeTab = key;
	}

	get quizTestItems() {
		return this.quizTestQuestionForm.get("items") as FormArray;
	}

	addMoreQuestionItem() {
		const item = this.fb.group<QuizTestQuestionTabForm>(new QuizTestQuestionTabForm());
		for (let index = 0; index < 3; index++) {
			const formGroup = new FormGroup(new QuizTestAnswerTabForm());
			if (index === 0) {
				formGroup.patchValue({
					answer: "",
					is_correct: true
				});
			}
			item.controls.quiz_answer.push(formGroup);
		}
		this.quizTestItems.push(item);
	}

	getSubItems(itemIndex: number) {
		return (this.quizTestItems.at(itemIndex) as FormGroup).get("quiz_answer") as FormArray;
	}

	getChoiceItem(itemIndex: number, itemIndex2: number) {
		return this.getSubItems(itemIndex).at(itemIndex2) as FormGroup;
	}

	selectedCorrectChoice(value: { index1: number; index2: number }) {
		for (let index = 0; index < 3; index++) {
			this.getChoiceItem(value.index1, index).get("is_correct")?.patchValue(false);
		}
		this.getChoiceItem(value.index1, value.index2).get("is_correct")?.patchValue(true);
	}

	handleClickBack() {
		this.router.navigate(["/health-promotion/health-library/quiz-test"]);
	}

	onSetRubricScore(event: { data: IAllScore }) {
		let newRubricList = [...this.rubricList];
		newRubricList.push({ ...event.data });
		this.rubricList = newRubricList.sort((a, b) => a.amount - b.amount);
	}

	onRemoveRubricScore(index: number) {
		let newRubricList = [...this.rubricList];
		newRubricList.splice(index, 1);
		this.rubricList = newRubricList.sort((a, b) => a.amount - b.amount);
	}

	handleClickSave() {
		this.quizTestItems.markAllAsTouched();
		this.quizTestDetailForm.markAllAsTouched();
		if (this.quizTestItems.invalid) {
			this.utilityService.displayErrorSnackbarWithMessage("กรุณาเพิ่มแบบทดสอบ");
			return;
		}

		if (this.quizTestDetailForm.invalid) {
			this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกรายระเอียดให้ครบถ้วน");
			return;
		}

		if (this.rubricList.length <= 0) {
			this.utilityService.displayErrorSnackbarWithMessage("กรุณาเพิ่มเกณฑ์การให้คะแนน");
			return;
		}

		const payload = QuizTestPayload.mapFromFormModel(
			this.quizTestDetailForm.getRawValue() as QuizTestDetailFormModel,
			ArticleTypeEnum.QUIZ_TEST
		);
		payload.mapAllSore(this.rubricList);
		payload.mapQuizTitle(this.quizTitleList);

		this.isProcessing = true;
		if (this.isEditMode) {
			this.healthCareWrapperService
				.updateClassroom(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isProcessing = false))
				)
				.subscribe({
					next: () => {
						this.utilityService.showSnackBarCloseLabel("Quiz test updated successfully");
						this.handleClickBack();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		} else {
			this.healthCareWrapperService
				.saveClassroom(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isProcessing = false))
				)
				.subscribe({
					next: () => {
						this.utilityService.showSnackBarCloseLabel("Quiz test added successfully");
						this.handleClickBack();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}
}
