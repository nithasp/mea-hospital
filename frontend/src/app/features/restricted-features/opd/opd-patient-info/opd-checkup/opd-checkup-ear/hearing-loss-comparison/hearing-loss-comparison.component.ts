import { AfterViewInit, Component, Input, OnInit } from "@angular/core";
import { FormArray, FormControl, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { OpdCheckupForm } from "@shared/models/forms/opd-checkup.form";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { OpdCheckupEarHearingLossEnum } from "@shared/enums/opd-checkup.enum";
import { HearingLossForm, EarHearingLevelForm, OpdCheckupEarForm } from "@shared/models/forms/opd-checkup-ear.form";
import { OpdCheckupViewModel } from "@shared/models/view/opd-checkup.view";

@Component({
	selector: "app-hearing-loss-comparison",
	templateUrl: "./hearing-loss-comparison.component.html",
	styleUrl: "./hearing-loss-comparison.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class HearingLossComparisonComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() checkUpDetail: OpdCheckupViewModel;

	public columns: any[] = [];
	public isLoading = false;
	public hearingLossComparisonList: any[] = [];

	constructor(private translocoService: TranslocoService) {
		super();
	}

	ngOnInit(): void {
		this.hearingLossComparisonList = [
			{ visit_date: "01-01-2024", left_ear: "Normal", right_ear: "Normal", summary: "Normal" },
      { visit_date: "01-01-2023", left_ear: "Normal", right_ear: "Abormal - Severe Loss", summary: "Abnormal" },
      { visit_date: "01-01-2022", left_ear: "Normal", right_ear: "Normal", summary: "Normal" },
      { visit_date: "01-01-2021", left_ear: "Normal", right_ear: "Normal", summary: "Normal" }
		];
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Visit Date", {}, "opd"),
				valueFieldPath: ["visit_date"],
				fieldId: "visit_date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("left_ear", {}, "opd"),
				valueFieldPath: ["left_ear"],
				fieldId: "left_ear"
			},
			{
				columnLabel: this.translocoService.selectTranslate("right_ear", {}, "opd"),
				valueFieldPath: ["right_ear"],
				fieldId: "right_ear"
			},
			{
				columnLabel: this.translocoService.selectTranslate("summary", {}, "opd"),
				valueFieldPath: ["summary"],
				fieldId: "summary"
			}
		];
	}
}
