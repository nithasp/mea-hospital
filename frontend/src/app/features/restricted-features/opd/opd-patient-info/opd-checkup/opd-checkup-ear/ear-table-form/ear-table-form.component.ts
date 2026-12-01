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

@Component({
	selector: "app-ear-table-form",
	templateUrl: "./ear-table-form.component.html",
	styleUrl: "./ear-table-form.component.scss",
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class EarTableFormComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() titleKey: string;
	@Input() checkUpForm: FormGroup<OpdCheckupForm>;
	@Input() frequencyOptions: Array<AutoCompleteOption<any>> = [];
	@Input() hearingLossOptions: Array<AutoCompleteOption<any>> = [];
	@Input() summaryOptions: Array<AutoCompleteOption<any>> = [];

	public columns: any[] = [];
	public summaryRadioData: IRadio[] = [];
	public hearingLossAbnormalOptions: Array<AutoCompleteOption<any>> = [];
	public titleKeyEnum = {
		HEARING_LEVEL: "hearing_level",
		HEARING_LOSS: "level_hearing_loss"
	};
	public hearingLossEnum = OpdCheckupEarHearingLossEnum;
	public abnormalFormControl = new FormControl<string | null>(null);

	constructor(private translocoService: TranslocoService) {
		super();
	}

	ngOnInit(): void {}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
			this.summaryOptions.forEach(_x => {
				this.summaryRadioData.push({
					value: _x.id,
					label: _x.value.toString(),
					thaiLabel: _x.thaiValue?.toString() ?? ""
				});
			});
			this.hearingLossAbnormalOptions = this.hearingLossOptions.filter(_y => _y.value !== this.hearingLossEnum.NORMAL);
		}, TABLE_LOAD_DELAY);
	}

	public get earFormGroup(): FormGroup<OpdCheckupEarForm> {
		return this.checkUpForm.controls.ear_examination as FormGroup;
	}

	public get rowsData(): FormArray<FormGroup<EarHearingLevelForm | HearingLossForm | any>> {
		if (this.titleKey === this.titleKeyEnum.HEARING_LEVEL) {
			return this.earFormGroup.controls.hearing_level as FormArray;
		} else {
			return this.earFormGroup.controls.hearing_loss as FormArray;
		}
	}

	public get formValues() {
		return this.rowsData.getRawValue();
	}

	public get hearingLossNormalID(): number {
		return this.hearingLossOptions.find(_x => _x.value === this.hearingLossEnum.NORMAL)?.id;
	}

	public onHearingLossValueChange(value: number, index: number, type: "normal" | "abnormal") {
		const fGroup: FormGroup<HearingLossForm> = this.rowsData.controls.at(index) as FormGroup<HearingLossForm>;

		fGroup.controls.normal.setValue(type === "normal" ? value : null);
		fGroup.controls.abnormal.setValue(type === "abnormal" ? value : null);
	}

	public getHearingLossNormalByIndex(index: number): number | null {
		const fGroup: FormGroup<HearingLossForm> = this.rowsData.controls.at(index) as FormGroup<HearingLossForm>;
		return fGroup.controls.normal.value;
	}

	public getAbnormalFormControlByIndex(index: number): number | any {
		const fGroup: FormGroup<HearingLossForm> = this.rowsData.controls.at(index) as FormGroup<HearingLossForm>;
		return fGroup.controls.abnormal;
	}

	private setTableConfig() {
		if (this.titleKey === this.titleKeyEnum.HEARING_LEVEL) {
			this.columns = this.hearingLevelColumns;
		} else {
			this.columns = this.hearingLossColumns;
		}
	}

	private get hearingLossColumns() {
		return [
			{
				columnLabel: this.translocoService.selectTranslate("ear", {}, "opd"),
				valueFieldPath: ["ear"],
				fieldId: "ear",
				width: "40%",
				minWidth: "40%",
				maxWidth: "40%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("normal", {}, "opd"),
				valueFieldPath: ["normal"],
				fieldId: "normal",
				width: "30%",
				minWidth: "30%",
				maxWidth: "30%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("abnormal", {}, "opd"),
				valueFieldPath: ["abnormal"],
				fieldId: "abnormal",
				width: "30%",
				minWidth: "30%",
				maxWidth: "30%"
			}
		];
	}

	private get hearingLevelColumns() {
		return [
			{
				columnLabel: this.translocoService.selectTranslate("no", {}, "opd"),
				valueFieldPath: ["no"],
				fieldId: "no",
				width: "2rem",
				minWidth: "2rem",
				maxWidth: "2rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("frequency", {}, "opd"),
				valueFieldPath: ["frequency"],
				fieldId: "frequency",
				width: "8rem",
				minWidth: "8rem",
				maxWidth: "8rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("left", {}, "opd"),
				valueFieldPath: ["left"],
				fieldId: "left",
				width: "6rem",
				minWidth: "6rem",
				maxWidth: "6rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("right", {}, "opd"),
				valueFieldPath: ["right"],
				fieldId: "right",
				width: "6rem",
				minWidth: "6rem",
				maxWidth: "6rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("summary", {}, "opd"),
				valueFieldPath: ["summary"],
				fieldId: "summary"
			}
		];
	}
}
