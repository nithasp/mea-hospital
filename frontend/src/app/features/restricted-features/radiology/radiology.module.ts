import { PatientHttpService } from "src/app/shared/services/local-services/http/patient-http.service";
import { PatientWrapperService } from "src/app/shared/services/local-services/wrapper/patient-wrapper.service";

import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenu, MatMenuTrigger } from "@angular/material/menu";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AppointmentHttpService } from "@shared/services/local-services/http/appointment-http.service";
import { NoteAlertHttpService } from "@shared/services/local-services/http/note-alert-http.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { NoteAlertWrapperService } from "@shared/services/local-services/wrapper/note-alert-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

import { LanguageSelectorComponent } from "./shared/language-selector/language-selector.component";
import { PdfPopupComponent } from "./shared/pdf-popup/pdf-popup.component";
import { RadiologyRoutingModule } from "./radiology-routing.module";

@NgModule({
	declarations: [PdfPopupComponent],
	imports: [
		CommonModule,
		RadiologyRoutingModule,
		ButtonComponent,
		IconComponent,
		LoaderContentComponent,
		MatDialogModule,
		MatMenu,
		MatMenuTrigger,
		IsEmptyPipe,
		LanguageSelectorComponent
	],
	providers: [
		OpdWrapperService,
		OpdHttpService,
		StaffWrapperService,
		StaffHttpService,
		NoteAlertWrapperService,
		NoteAlertHttpService,
		PatientWrapperService,
		PatientHttpService,
		AppointmentHttpService,
		AppointmentWrapperService
	]
})
export class RadiologyModule {}
