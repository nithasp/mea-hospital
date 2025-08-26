import { of } from "rxjs";
import { IAllScore } from "src/app/features/restricted-features/health-promotion/core/interfaces/http/IHealthLibrary";
import { IStatus } from "src/app/features/restricted-features/health-promotion/core/interfaces/http/IStatus";
import { QuizTestDetailForm } from "src/app/features/restricted-features/health-promotion/core/models/forms/quiz-test-detail.form";
import { QuizTestQuestionTabForm } from "src/app/features/restricted-features/health-promotion/core/models/forms/quiz-test-tab.form";

import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from "@angular/core";
import { FormArray, FormGroup, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";

import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { RubricFormModalComponent } from "../../modals/rubric-form-modal/rubric-form-modal.component";

@Component({
	selector: "app-detail-form-tab",
	templateUrl: "./detail-form-tab.component.html",
	styleUrls: ["./detail-form-tab.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class DetailFormTabComponent extends BaseComponent implements OnInit {
	@Input() isViewMode: boolean;
	@Input() rubricList: IAllScore[];
	@Input() statusOptions: AutoCompleteOption<IStatus>[] = [];
	@Input() quizTestDetailForm: FormGroup<QuizTestDetailForm>;
	@Input() quizTestQuestionForm: FormGroup;
	@Input() quizTestItems: FormArray<FormGroup<QuizTestQuestionTabForm>>;
	@Input() isDisabledDateAndTime: boolean = false;
	@Output() setRubricScore: EventEmitter<{
		data: any;
	}> = new EventEmitter<{ data: IAllScore }>();
	@Output() removeRubricScore: EventEmitter<number> = new EventEmitter<number>();
	@ViewChild("action") action: TemplateRef<any>;
	columns: ITableColumn<IAllScore>[];
	isLoading: boolean = false;
	isEditMode: boolean = false;

	isDisabledFlag: boolean = false;

	isFirstRender: boolean = true;

	constructor(
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private utilityService: UtilityService,
		private route: ActivatedRoute
	) {
		super();
	}

	ngOnInit() {
		this.handleRouteData();
		this.setTableConfig();
		this.onChangeFlag();
	}

	onChangeFlag() {
		if (!this.isViewMode) {
			this.quizTestDetailForm.controls.flag.valueChanges.pipe(this.pickUntil()).subscribe(value => {
				if (!this.isEditMode) {
					this.resetDateTime(value);
				} else {
					if (!this.isFirstRender) {
						this.resetDateTime(value);
					} else {
						this.isFirstRender = false;
					}
				}
			});
		}
	}

	resetDateTime(value: boolean | null) {
		if (value) {
			this.isDisabledDateAndTime = true;
			this.quizTestDetailForm.controls.start_date.clearValidators();
			this.quizTestDetailForm.controls.start_date.reset();
			this.quizTestDetailForm.controls.start_publish_time.clearValidators();
			this.quizTestDetailForm.controls.start_publish_time.reset();
			this.quizTestDetailForm.controls.end_date.clearValidators();
			this.quizTestDetailForm.controls.end_date.reset();
			this.quizTestDetailForm.controls.end_publish_time.clearValidators();
			this.quizTestDetailForm.controls.end_publish_time.reset();
		} else {
			this.isDisabledDateAndTime = false;
			this.quizTestDetailForm.controls.start_date.addValidators([Validators.required]);
			this.quizTestDetailForm.controls.start_date.reset();
			this.quizTestDetailForm.controls.start_publish_time.addValidators([Validators.required]);
			this.quizTestDetailForm.controls.start_publish_time.reset();
			this.quizTestDetailForm.controls.end_date.addValidators([Validators.required]);
			this.quizTestDetailForm.controls.end_date.reset();
			this.quizTestDetailForm.controls.end_publish_time.addValidators([Validators.required]);
			this.quizTestDetailForm.controls.end_publish_time.reset();
		}
		this.quizTestDetailForm.controls.start_date.updateValueAndValidity();
		this.quizTestDetailForm.controls.start_publish_time.updateValueAndValidity();
		this.quizTestDetailForm.controls.end_date.updateValueAndValidity();
		this.quizTestDetailForm.controls.end_publish_time.updateValueAndValidity();
	}

	handleRouteData() {
		this.isViewMode = this.route.snapshot.data["isViewMode"];
		this.isEditMode = this.route.snapshot.data["isEditMode"];
	}

	findMaximumAmountRubric() {
		if (this.rubricList.length > 0) {
			const maxAmountObj = this.rubricList.reduce(
				(max, obj) => (obj.amount > max.amount ? obj : max),
				this.rubricList[0]
			);
			return maxAmountObj;
		}
		return { amount: 0, mea_coin: 0 };
	}

	openAddRubric() {
		if (this.findMaximumAmountRubric().amount >= this.quizTestItems.controls.length) {
			this.utilityService.displayErrorSnackbarWithMessage(
				"ไม่สามารถเพิ่มเกณฑ์การให้คะแนนได้อีกเนื่องจากครบตามจำนวนทั้งหมดเเล้ว"
			);
			return;
		}

		const dialogRef = this.matDialog.open(RubricFormModalComponent, {
			width: MODAL_WIDTH,
			autoFocus: false,
			data: {
				quizTestItems: this.quizTestItems
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const { data, isEditMode } = response;
					if (data) {
						if (isEditMode) {
							// if (index !== -1) this.medicalFeesDiseaseList[index] = { ...data, id: rowData?.id };
						} else {
							this.setRubricScore.emit({ data: data });
							const maximumMeaCoin =
								this.rubricList.length > 0 ? this.findMaximumAmountRubric().mea_coin : data.mea_coin;
							this.quizTestDetailForm.controls.number_of_coin.patchValue(maximumMeaCoin);
						}
					}
				}
			});
	}

	handleClickViewRubric(index: number) {
		this.matDialog.open(RubricFormModalComponent, {
			width: MODAL_WIDTH,
			autoFocus: false,
			data: {
				quizTestItems: this.quizTestItems,
				rubricDetail: this.rubricList[index],
				isViewMode: true
			}
		});
	}

	handleClickDeleteRubric(index: number) {
		this.removeRubricScore.emit(index);
	}

	private setTableConfig() {
		const columnTable: ITableColumn<IAllScore>[] = [
			{
				columnLabel: this.translocoService.selectTranslate(
					"Minimum Number of Questions Answered Correctly",
					{},
					"healthPromotion"
				),
				valueFieldPath: ["amount"],
				fieldId: "amount",
				width: "250px"
				// cellTemplate: this.nameTemplate,
			},
			{
				columnLabel: this.translocoService.selectTranslate("Compliment", {}, "healthPromotion"),
				valueFieldPath: ["compliment"],
				fieldId: "compliment"
				// cellTemplate: this.nameTemplate,
			},
			{
				columnLabel: this.translocoService.selectTranslate("Number of MEA Coins Received", {}, "healthPromotion"),
				valueFieldPath: ["mea_coin"],
				fieldId: "mea_coin",
				width: "200px"
				// cellTemplate: this.nameTemplate,
			},
			{
				columnLabel: of("Plus"),
				valueFieldPath: null,
				fieldId: "action",
				width: "50px",
				cellTemplate: this.action
			}
		];

		if (this.isViewMode) {
			columnTable.splice(columnTable.length - 1, 1);
		}
		this.columns = columnTable;
	}
}
