import { CommonModule } from "@angular/common";
import { Component, Input, OnChanges, SimpleChanges } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { MatTooltipModule } from "@angular/material/tooltip";
import { ProfileHeaderComponent } from "@layout/profile-header/profile-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { AgeInfoComponent } from "@shared/components/wrapper/age-info/age-info.component";
import { NoteAlertComponent } from "@shared/components/wrapper/note-alert/note-alert.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { AgePipe } from "@shared/pipes/age.pipe";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { ConcealPatientPipe } from "@shared/pipes/conceal-patient.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { NameTranslationPipe } from "@shared/pipes/name-translation.pipe";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

import { AccordionModule } from "../../../../ui/accordion/accordion.module";
import { UpdateAtInfoV2Component } from "../../wrapper/update-at-info-v2/update-at-info-v2.component";
import { PatientDrawerComponent } from "../patient-drawer/patient-drawer.component";

export interface PatientAdmitRequestData {
	wards: string[];
	roomType: string[];
	diagnosisList: string[];
	date: string;
	time: string;
	stationName: string;
	primaryDoctor: string;
	departmentName: string;
	doctorRequestName: string;
	status: string;
	chiefComplaint: string;
	doctorAdmitNote: string;
}

@Component({
	selector: "app-paitent-admit-request-banner",
	templateUrl: "./paitent-admit-request-banner.component.html",
	styleUrls: ["./paitent-admit-request-banner.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		IconComponent,
		TextBadgeComponent,
		ProfileHeaderComponent,
		AvatarComponent,
		NameTranslationPipe,
		IsEmptyPipe,
		ButtonComponent,
		ChipSetComponent,
		CommonDatePipe,
		AgePipe,
		TranslocoModule,
		LoaderContentComponent,
		PersonComponent,
		AgeInfoComponent,
		NoteAlertComponent,
		MatMenuModule,
		PatientDrawerComponent,
		MatTooltipModule,
		ConcealPatientPipe,
		AccordionModule,
		UpdateAtInfoV2Component
	]
})
export class PaitentAdmitRequestBannerComponent implements OnChanges {
	@Input() paitentAdmitRequestData?: PatientAdmitRequestData | any;

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["patientAdmitRequestData"]) {
			// Handle the change, for example:
			console.log("Patient admit request data changed:", this.paitentAdmitRequestData);
			// You could load more data based on the patientAdmitRequestData changes here
		}
	}
}
