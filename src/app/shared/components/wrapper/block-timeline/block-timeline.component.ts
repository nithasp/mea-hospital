import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, Input, OnChanges, SimpleChanges } from "@angular/core";
import { TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BASIC_UPDATE_AREA, RELATION_UPDATE_AREA } from "@shared/constants/history-log-update-area";
import { AlertNoteFieldsEnum } from "@shared/enums/alert-note-fields.enum";
import { convertToLocal, formatDate } from "@shared/functions/date.functions";
import { translateFullName } from "@shared/functions/translation.functions";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IChangedData } from "@shared/models/interfaces/http/ILog";
import { LogViewModel } from "@shared/models/view/log.view";
import { Person } from "@shared/models/view/person.view";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AvatarComponent } from "@ui/avatar/avatar.component";

import { PersonComponent } from "../person/person.component";

@Component({
	selector: "app-block-timeline",
	standalone: true,
	templateUrl: "./block-timeline.component.html",
	styleUrls: ["./block-timeline.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [CommonModule, AvatarComponent, TranslocoModule, IsEmptyPipe, CommonDatePipe, PersonComponent]
})
export class BlockTimelineComponent extends BaseComponent implements OnChanges {
	@Input() noteAlertLogs: LogViewModel[] = [];
	alertNoteFieldsEnum = AlertNoteFieldsEnum;
	startDate: string;
	endDate: string;

	constructor(private translocoService: TranslocoService) {
		super();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["noteAlertLogs"]) {
			if (!this.noteAlertLogs?.length) return;
			this.noteAlertLogs.map(logs => {
				if (logs.changedData)
					logs.changedData.map(changedData => {
						changedData.changedInfo = this.getInfoMessage(
							changedData.fieldName as AlertNoteFieldsEnum,
							changedData.newValue,
							changedData.updatedArea as string,
							changedData
						);
						if (changedData.fieldName === this.alertNoteFieldsEnum.START_DATE) {
							this.startDate = changedData.newValue as string;
							this.endDate = logs.changedData.find(endDate => endDate.fieldName === this.alertNoteFieldsEnum.END_DATE)
								?.newValue as string;
						}
					});
			});

			this.startDate = formatDate(this.startDate, "MM/DD");
			this.endDate = formatDate(this.endDate, "MM/DD");
		}
	}

	getInfoMessage(
		fieldName: AlertNoteFieldsEnum,
		value: string | IMasterData,
		updatedArea: string = "",
		changeData: IChangedData
	) {
		const newValue = typeof value !== "object" ? value : value?.label;
		if (!!updatedArea) {
			updatedArea = Object.values(BASIC_UPDATE_AREA).includes(updatedArea)
				? "BASIC_"
				: Object.values(RELATION_UPDATE_AREA).includes(updatedArea)
				? "CONTACT_"
				: "ADDRESS_";
		}
		switch (fieldName) {
			case AlertNoteFieldsEnum.PROFILE_PIC_DOC || AlertNoteFieldsEnum.PROFILE_PIC:
				return this.translocoService.translate(`Change the profile pic.`, {}, "ui");
			case AlertNoteFieldsEnum.NOTE || AlertNoteFieldsEnum.NOTE_SMALL_CASE:
				return this.translocoService.translate(`${updatedArea}NOTE_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.PHONE_EXTENSION:
				return this.translocoService.translate(`PHONE_EXTENSION_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.DEPARTMENT:
				return this.translocoService.translate(`DEPT_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.INSTITUTION:
				return this.translocoService.translate(`INSTITUTE_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.NURSE_STATION:
				return this.translocoService.translate(`NURSE_STATION_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.SEND_TO_ALL_INSTITUTIONS:
				return this.translocoService.translate(`Companywide is selected`, {}, "ui");
			case AlertNoteFieldsEnum.SEVERITY:
				return this.translocoService.translate(`PRIORITY_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.ONLY_FOR_CURRENT_VISIT:
				return this.translocoService.translate(`VISIT_STATUS_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.TITLE:
				return this.translocoService.translate(`${updatedArea}TITLE_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.PERSON_TITLE:
				return this.translocoService.translate(`${updatedArea}TITLE_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.FIRST_NAME:
				return this.translocoService.translate(`${updatedArea}FIRST_NAME_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.MIDDLE_NAME:
				return this.translocoService.translate(`${updatedArea}MIDDLE_NAME_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.LAST_NAME:
				return this.translocoService.translate(`${updatedArea}LAST_NAME_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.FIRST_NAME_TH:
				return this.translocoService.translate(`FIRST_NAME_TH_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.MIDDLE_NAME_TH:
				return this.translocoService.translate(`MIDDLE_NAME_TH_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.LAST_NAME_TH:
				return this.translocoService.translate(`LAST_NAME_TH_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.GENDER:
				return this.translocoService.translate(`GENDER_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.PASSPORT:
				return this.translocoService.translate(`PASSPORT_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.CITIZEN_ID:
				return this.translocoService.translate(`CITIZEN_ID_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.NON_THAI_ID:
				return this.translocoService.translate(`NON_THAI_ID_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.DOB:
				return this.translocoService.translate(`DOB_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.DOB_TIME:
				return this.translocoService.translate(`DOB_TIME_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.IS_CONCEAL_PATIENT:
				return this.translocoService.translate(`IS_CONCEAL_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.EMPLOYEE_ID:
				return this.translocoService.translate(`EMPLOYEE_ID_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.OCCUPATION:
				return this.translocoService.translate(`OCCUPATION_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.BRANCH_EMPLOYEE:
				return this.translocoService.translate(`BRANCH_EMPLOYEE_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.PATIENT_STATUS:
				return this.translocoService.translate(`PATIENT_STATUS_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.PATIENT_STATUS_NOTE:
				return this.translocoService.translate(`PATIENT_STATUS_NOTE_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.PATIENT_STATUS_RECORDED_BY:
				return this.translocoService.translate(`PATIENT_STATUS_RECORDED_BY_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.EMAIL:
				return this.translocoService.translate(`EMAIL_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.PHONE:
				return this.translocoService.translate(`PHONE_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.COUNTRY_CODE:
				return this.translocoService.translate(`COUNTRY_CODE_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.LINE_1:
				return this.translocoService.translate(`${updatedArea}LINE1_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.LINE_2:
				return this.translocoService.translate(`${updatedArea}LINE2_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.SUB_DISTRICT:
				return this.translocoService.translate(`${updatedArea}SUB_DISTRICT_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.DISTRICT:
				return this.translocoService.translate(`${updatedArea}DISTRICT_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.PROVINCE:
				return this.translocoService.translate(`${updatedArea}PROVINCE_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.COUNTRY:
				return this.translocoService.translate(`${updatedArea}COUNTRY_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.POSTAL_CODE:
				return this.translocoService.translate(`${updatedArea}POSTAL_CODE_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.OTHER_RELATION_LABEL:
				return this.translocoService.translate(`OTHER_RELATION_LABEL_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.DATE_OF_DEATH:
				return this.translocoService.translate(`DATE_OF_DEATH_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.TIME_OF_DEATH:
				return this.translocoService.translate(`TIME_OF_DEATH_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.NATIONALITY:
				return this.translocoService.translate(`NATIONALITY_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.OTHER_NATIONALITY_LABEL:
				return this.translocoService.translate(`OTHER_NATIONALITY_LABEL_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.ETHNICITY:
				return this.translocoService.translate(`ETHNICITY_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.BLOOD_GROUP:
				return this.translocoService.translate(`BLOOD_GROUP_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.RH_FACTOR:
				return this.translocoService.translate(`RH_FACTOR_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.MARITAL_STATUS:
				return this.translocoService.translate(`MARITAL_STATUS_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.RELIGION:
				return this.translocoService.translate(`RELIGION_CHANGE`, { value: newValue || "-" }, "ui");
			case AlertNoteFieldsEnum.PATIENT_ID:
				return this.translocoService.translate(
					`PATIENT_ID_CHANGE`,
					{
						mainPatientName: translateFullName(changeData.mainPatient as Person) || "-",
						mainPatientId: changeData.mainPatient.id || "-",
						subPatientName: translateFullName(changeData.subPatient as Person) || "-",
						subPatientId: changeData.subPatient.id || "-",
						date: convertToLocal(changeData.recordedAt, "DD-MM-YYYY"),
						mergedBy: translateFullName(changeData.recordedBy as Person) || "-"
					},
					"ui"
				);

			default:
				return "";
		}
	}
}
