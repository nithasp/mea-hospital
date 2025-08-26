import { Component, Input } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEBOUNCE_TIME, TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { OpdCheckupEarFormEnum, OpdCheckupEarHearingLossEnum } from "@shared/enums/opd-checkup.enum";
import {
	HearingLossForm,
	HearingLossFormModel,
	EarHearingLevelForm,
	EarHearingLevelFormModel,
	OpdCheckupEarForm,
	OpdCheckupEarFormModel
} from "@shared/models/forms/opd-checkup-ear.form";
import { OpdCheckupForm } from "@shared/models/forms/opd-checkup.form";
import { OpdCheckupEarViewModel, OpdCheckupViewModel } from "@shared/models/view/opd-checkup.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { Chart } from "angular-highcharts";
import { debounceTime, forkJoin } from "rxjs";

@Component({
	selector: "app-opd-checkup-ear",
	templateUrl: "./opd-checkup-ear.component.html",
	styleUrl: "./opd-checkup-ear.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class OpdCheckupEarComponent extends BaseComponent {
	@Input() checkUpDetail: OpdCheckupViewModel;
	@Input() checkUpForm: FormGroup<OpdCheckupForm>;

	public isEnumLoading = false;
	public titleKeyEnum = {
		HEARING_LEVEL: "hearing_level",
		HEARING_LOSS: "level_hearing_loss"
	};
	public hearingLossOptions: Array<AutoCompleteOption<any>> = [];
	public frequencyOptions: Array<AutoCompleteOption<any>> = [];
	public summaryOptions: Array<AutoCompleteOption<any>> = [];
	public messageMaxChar = TEXT_AREA_MAX_CHARS;
	public hearingLossEnum = OpdCheckupEarHearingLossEnum;
	public hearingLossSummaryRadioData: IRadio[] = [];
	public chartOptions: Highcharts.Options;
	public chart: Chart;

	constructor(public fb: FormBuilder, private sharedWrapperService: SharedWrapperService) {
		super();
	}

	ngOnInit(): void {
		this.getEnumData();
		this.renderChart();
	}

	ngAfterViewInit(): void {
		this.listenHearingLevelFormChanges();
	}

	public getEnumData() {
		this.isEnumLoading = true;

		forkJoin([
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.OPD_CHECKUP_HEARING_LOSS }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.OPD_CHECKUP_FREQUENCY }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.OPD_CHECKUP_SUMMARY }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.OPD_CHECKUP_HEARING_LOSS_SUMMARY })
		]).subscribe({
			next: ([hearingLossOptions, frequencyOptions, summaryOptions, hearingLossSummary]) => {
				this.hearingLossOptions = hearingLossOptions;
				this.frequencyOptions = frequencyOptions;
				this.summaryOptions = summaryOptions;

				hearingLossSummary?.forEach(_x => {
					this.hearingLossSummaryRadioData.push({
						value: _x.id,
						label: _x.value.toString(),
						thaiLabel: _x.thaiValue?.toString() ?? ""
					});
				});

				this.initEarFormValues();
			},
			complete: () => (this.isEnumLoading = false)
		});
	}

	private listenHearingLevelFormChanges() {
		this.earFormGroup.controls.hearing_level.valueChanges.pipe(debounceTime(2000), this.pickUntil()).subscribe(_val => {
			this.renderChart();
		});
	}

	public get earExamineValue(): OpdCheckupEarViewModel {
		return this.checkUpDetail.ear_examination ?? {};
	}

	public get earFormGroup(): FormGroup<OpdCheckupEarForm> {
		return this.checkUpForm.controls.ear_examination as FormGroup;
	}

	public get hearingLossFormArray(): FormArray<FormGroup<HearingLossForm>> {
		return this.earFormGroup.controls.hearing_loss as FormArray;
	}

	public get hearingLevelFormArray(): FormArray<FormGroup<EarHearingLevelForm>> {
		return this.earFormGroup.controls.hearing_level as FormArray;
	}

	private initEarFormValues(): void {
		this.initHearingLossFormValues();
		this.initHearingLevelFormValues();
	}

	private initHearingLossFormValues(): void {
		const isLeftNormal = this.hearingLossOptions.find(
			_x => _x.id === this.earExamineValue.hearing_loss_left?.id && _x.value === this.hearingLossEnum.NORMAL
		);
		const isRightNormal = this.hearingLossOptions.find(
			_x => _x.id === this.earExamineValue.hearing_loss_right?.id && _x.value === this.hearingLossEnum.NORMAL
		);

		const leftData = HearingLossFormModel.mapFromViewModel({
			ear: OpdCheckupEarFormEnum.LEFT_EAR,
			normal: isLeftNormal?.id ?? null,
			abnormal: !isLeftNormal?.id ? this.earExamineValue.hearing_loss_left?.id : null
		});

		const RightData = HearingLossFormModel.mapFromViewModel({
			ear: OpdCheckupEarFormEnum.RIGHT_EAR,
			normal: isRightNormal?.id ?? null,
			abnormal: !isRightNormal?.id ? this.earExamineValue.hearing_loss_right?.id : null
		});

		const leftFormGroup = this.fb.group<HearingLossForm>(new HearingLossForm());
		leftFormGroup.patchValue(leftData);
		const rightFormGroup = this.fb.group<HearingLossForm>(new HearingLossForm());
		rightFormGroup.patchValue(RightData);

		this.hearingLossFormArray.push(leftFormGroup);
		this.hearingLossFormArray.push(rightFormGroup);
	}

	private initHearingLevelFormValues(): void {
		this.frequencyOptions.forEach(_ele => {
			const freqData = this.earExamineValue.frequency ?? [];
			const selectedValue = freqData.find(_x => _x.frequency?.id === _ele.id);
			const formGroup = this.fb.group<EarHearingLevelForm>(new EarHearingLevelForm());
			const mappedData = EarHearingLevelFormModel.mapFromViewModel({
				frequency: selectedValue?.frequency?.id
					? selectedValue?.frequency
					: ({ id: _ele.id, name: _ele.value, name_local: _ele.thaiValue } as any),
				hearing_left: selectedValue?.hearing_left ?? null,
				hearing_right: selectedValue?.hearing_right ?? null,
				hearing_summary: selectedValue?.hearing_summary ?? ""
			});

			formGroup.patchValue(mappedData);

			this.hearingLevelFormArray.push(formGroup);
		});
	}

	private renderChart(): void {
		this.chartOptions = {
			chart: {
				type: "line"
			},
			credits: {
				enabled: false
			},
			legend: {
				enabled: false
			},
			title: {
				text: ""
			},
			xAxis: {
				lineColor: "#EBEBEB",
				lineWidth: 2,
				categories: this.frequencyOptions.map(_x => _x.value?.toString())
			},
			yAxis: {
				title: {
					text: ""
				},
				min: 0,
				max: 130,
				tickInterval: 10,
				lineColor: "#EBEBEB",
				lineWidth: 2,
				reversed: true,
				plotLines: [
					{
						color: "#7C7C7C",
						width: 1,
						value: 25
					}
				]
			},
			plotOptions: {
				line: {
					dataLabels: {
						enabled: true
					},
					enableMouseTracking: true
				},
				series: {
					marker: {
						enabled: true,
						radius: 4
					}
				}
			},
			series: [
				{
					name: "Left",
					type: "line",
					data: this.earFormGroup.controls.hearing_level.controls.map(_x => _x.controls.hearing_left.value),
					dashStyle: "Dash",
					color: "#198FFF",
					marker: {
						symbol:
							'url(data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10"><line x1="0" y1="0" x2="10" y2="10" stroke="%23198FFF" stroke-width="2"/><line x1="0" y1="10" x2="10" y2="0" stroke="%23198FFF" stroke-width="2"/></svg>)',
						radius: 4,
						fillColor: "#198FFF"
					},
					dataLabels: {
						enabled: false
					}
				},
				{
					name: "Right",
					type: "line",
					data: this.earFormGroup.controls.hearing_level.controls.map(_x => _x.controls.hearing_right.value),
					color: "#F57D71",
					marker: {
						symbol: "circle",
						radius: 4,
						fillColor: "#F57D71"
					},
					dataLabels: {
						enabled: false
					}
				}
			]
		};
		this.chart = new Chart(this.chartOptions);
	}
}
