import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { PrintModalComponent } from "@shared/components/feature/print-modal/print-modal.component";
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { DATE_PAYLOAD_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { MODAL_WIDTH_SM } from "@shared/constants/utility";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { formatDate, getCurrentLocalDateTime } from "@shared/functions";
import { EmergencyAndAccidentForm } from "@shared/models/forms/emergency-and-accident.form";
import { EmergencyAndAccidentViewModel } from "@shared/models/view/emergency-and-accident.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { TranslateDataPipe } from "@shared/pipes/translate-data.pipe";
import { EmergencyAndAccidentHttpService } from "@shared/services/local-services/http/emergency-and-accident-http.service";
import { EmergencyAndAccidentWrapperService } from "@shared/services/local-services/wrapper/emergency-and-accident-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { remove } from "lodash";

@Component({
  selector: "app-emergency-form",
  standalone: true,
  templateUrl: "./emergency-form.component.html",
  styleUrl: "./emergency-form.component.scss",
	imports: [
		CommonModule,
		TranslocoModule,

		BlockInfoComponent,
		ButtonComponent,
		IconComponent,
		InputDateComponent,
		InputTimeComponent,
		InputRadioComponent,
		SelectComponent,
		InputCheckboxComponent,
		InputTextComponent,
		MasterSelectComponent,
		TextInfoComponent,

		TranslateDataPipe,
		IsEmptyPipe
	],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "opd" },
		EmergencyAndAccidentHttpService,
		EmergencyAndAccidentWrapperService
	]
})
export class EmergencyFormComponent {
	@Input() emergencyAndAccidentForm: FormGroup<EmergencyAndAccidentForm>;
	@Input() emergencyAndAccidentViewModel: EmergencyAndAccidentViewModel;
	@Input() emergencyTypeEnum: AutoCompleteOption<string>[] = [];
	@Input() priorityEnum: IRadio[] = [];
	@Input() visitStartDate: string;
	@Input() visitStartTime: string;
	@Input() isViewOnly: boolean = false;

	public masterDataEnum = MasterDataEnum;
	public currentDate: string = getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT);

	get currentTime(): string {
		return getCurrentLocalDateTime(TIME_PAYLOAD_FORMAT);
	}

	get minEndTime(): string {
		let minTime = "00:00";
		if(this.emergencyAndAccidentForm.controls.start_date.value === this.emergencyAndAccidentForm.controls.end_date.value) {
			minTime = this.emergencyAndAccidentForm.controls.start_time.value ?? "00:00";
		} else if(this.emergencyAndAccidentForm.controls.end_date.value === this.visitStartDate) {
			minTime = this.visitStartTime;
		}

		return minTime;
	}

	constructor(
		private _matDialog: MatDialog,
		private _emergencyAndAccidentWrapperService: EmergencyAndAccidentWrapperService,
		private _translocoService: TranslocoService,
	) {

	}

	public convertDateFormat = (date: any): string => {
		if(typeof date === "object") {
			return formatDate(date, DATE_PAYLOAD_FORMAT);
		}

		return date;
	}

	public maxTime(date: string | null): string {
		return (this.convertDateFormat(date) === this.currentDate) ? this.currentTime : "23:59";
	}

	public isEmergencyTpeChecked(enumId: number): boolean {
		return !!this.emergencyAndAccidentForm.controls.emergency_type.value?.includes(enumId);
	}

	public updateEmergencyTypeControl(enumId: number, isChecked: boolean): void {
		const emergencyTypeValue = this.emergencyAndAccidentForm.controls.emergency_type.value ?? [];
		const isAlreadyAvailable = emergencyTypeValue.includes(enumId);
		if(isChecked) {
			!isAlreadyAvailable && this.emergencyAndAccidentForm.controls.emergency_type.setValue([...emergencyTypeValue, enumId]);
		} else {
			isAlreadyAvailable && this.emergencyAndAccidentForm.controls.emergency_type.setValue(remove(emergencyTypeValue, enumId));
		}
	}

	public openPrintDialog(): void {
		const dialogRef = this._matDialog.open(PrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printEmergencySummary,
				filters: {
					id: this.emergencyAndAccidentViewModel.id,
				},
				showPrintLang: true,
				showPrintAll: false,
				printMenus: [
					{
						id: false,
						name: this._translocoService.selectTranslate("emergency_summary", {}, "opd")
					},
					{
						id: true,
						name: this._translocoService.selectTranslate("emergency_summary_blank", {}, "opd")
					}
				]
			}
		});
	}

	private printEmergencySummary = (filters: { id: number; th_lang: boolean; selected_id: boolean; }) => {
		const apiFilter = {
			id: filters.id,
			lang: filters.th_lang ? "TH" : "EN",
			blank: filters.selected_id,
		};
    return this._emergencyAndAccidentWrapperService.printEmergencySummary(apiFilter);
  }
}
