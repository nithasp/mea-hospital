import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { RewardDeliveryViewModel } from "../../core/views/rewardDelivery.view";
import { IEmployeeExercise } from "../../core/interfaces/http/IEmployee";

@Component({
  selector: 'app-exercise-information-tab-view',
  templateUrl: './exercise-information-tab-view.component.html',
  styleUrls: ['./exercise-information-tab-view.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})

export class ExerciseInformationTabViewComponent extends BaseComponent implements OnInit {
	@Input() exerciseData: IEmployeeExercise[] = [];
  @Input() surveyData: IEmployeeExercise[] = [];
  @Input() happyData: IEmployeeExercise[] = [];
	@Input() isViewMode: boolean = false;
	@Output() setIndexDeleteReward = new EventEmitter<number>();
	@Output() setexerciseData: EventEmitter<{
		index: number;
		data: any;
	}> = new EventEmitter<{ index: number; data: any }>();
	@ViewChild("action") action: TemplateRef<any>;
	isLoading = false;
	columns1: any = [];
  columns2: any = [];
  columns3: any = [];
  columns4: any = [];
	rewardDeliveryOptions: AutoCompleteOption<RewardDeliveryViewModel>[];

	constructor(
		private translocoService: TranslocoService,
	) {
		super();
	}

	ngOnInit() {
		this.setTableConfig1();
    this.setTableConfig2();
    this.setTableConfig3();
    this.setTableConfig4();
	}

	private setTableConfig1() {
		const columnTable = [
			{
				columnLabel: this.translocoService.selectTranslate("Number", {}, "healthPromotion"),
				valueFieldPath: ["index"],
				fieldId: "index"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Title", {}, "healthPromotion"),
				valueFieldPath: ["title_th"],
				fieldId: "title_th"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Amount", {}, "healthPromotion"),
				valueFieldPath: ["amount"],
				fieldId: "amount"
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit", {}, "healthPromotion"),
				valueFieldPath: ["unit_th"],
				fieldId: "unit_th"
			},
			{
				columnLabel: this.translocoService.selectTranslate("choice_status", {}, "healthPromotion"),
				valueFieldPath: ["choice_status"],
				fieldId: "choice_status"
			}
		];

		if (this.isViewMode) {
			columnTable.splice(columnTable.length - 1, 1);
		}
		this.columns1 = columnTable;
	}
  private setTableConfig2() {
		const columnTable = [
			{
				columnLabel: this.translocoService.selectTranslate("Number", {}, "healthPromotion"),
				valueFieldPath: ["index"],
				fieldId: "index"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Season Name", {}, "healthPromotion"),
				valueFieldPath: ["title_th"],
				fieldId: "title_th"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Season Type", {}, "healthPromotion"),
				valueFieldPath: ["amount"],
				fieldId: "amount"
			},
			{
				columnLabel: this.translocoService.selectTranslate("healthy_score_name", {}, "healthPromotion"),
				valueFieldPath: ["unit_th"],
				fieldId: "unit_th"
			},
			{
				columnLabel: this.translocoService.selectTranslate("period", {}, "healthPromotion"),
				valueFieldPath: ["choice_status"],
				fieldId: "choice_status"
			}
		];

		if (this.isViewMode) {
			columnTable.splice(columnTable.length - 1, 1);
		}
		this.columns2 = columnTable;
	}
  private setTableConfig3() {
		const columnTable = [
			{
				columnLabel: this.translocoService.selectTranslate("assessment_date", {}, "healthPromotion"),
				valueFieldPath: ["date"],
				fieldId: "date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("sweet_food_consumption_result", {}, "healthPromotion"),
				valueFieldPath: ["valueSweet"],
				fieldId: "valueSweet"
			},
			{
				columnLabel: this.translocoService.selectTranslate("salty_food_consumption_result", {}, "healthPromotion"),
				valueFieldPath: ["valueFatty"],
				fieldId: "valueFatty"
			},
			{
				columnLabel: this.translocoService.selectTranslate("fatty_food_consumption_result", {}, "healthPromotion"),
				valueFieldPath: ["valueSalty"],
				fieldId: "valueSalty"
			}
		];

		if (this.isViewMode) {
			columnTable.splice(columnTable.length - 1, 1);
		}
		this.columns3 = columnTable;
	}
  private setTableConfig4() {
		const columnTable = [
			{
				columnLabel: this.translocoService.selectTranslate("assessment_date", {}, "healthPromotion"),
				valueFieldPath: ["date"],
				fieldId: "date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("happiness_scoret", {}, "healthPromotion"),
				valueFieldPath: ["point"],
				fieldId: "point"
			}
		];

		if (this.isViewMode) {
			columnTable.splice(columnTable.length - 1, 1);
		}
		this.columns4 = columnTable;
	}
}