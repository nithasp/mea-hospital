import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { AdmissionNoteComponent } from "./admission-note.component";
import { AdmissionNoteRoutingModule } from "./admission-note-routing.module";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { PhysicalExamAndHistoryModule } from "./physical-exam-and-history/physical-exam-and-history.module";
import { InitialPatientAssessmentFormModule } from "./initial-patient-assessment-form/initial-patient-assessment-form.module";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { IpdAdmissionNoteHttpService } from "@shared/services/local-services/http/ipd-admission-note-http.service";
import { IpdAdmissionNoteWrapperService } from "@shared/services/local-services/wrapper/ipd-admission-note-wrapper.service";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { AdmitRequestWrapperService } from "@shared/services/local-services/wrapper/admit-request-wrapper.service";
import { AdmitRequestHttpService } from "@shared/services/local-services/http/admit-request-http.service";

@NgModule({
	imports: [
		CommonModule,
		AdmissionNoteRoutingModule,
		TranslocoModule,
		TabLinksModule,
		PhysicalExamAndHistoryModule,
		InitialPatientAssessmentFormModule
	],
	declarations: [AdmissionNoteComponent],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "ipd" },
		OpdWrapperService,
		OpdHttpService,
		StaffWrapperService,
		StaffHttpService,
		CompanyWrapperService,
		CompanyHttpService,
		IpdAdmissionNoteWrapperService,
		IpdAdmissionNoteHttpService,
    ConfirmationGuard,
    AdmitRequestWrapperService,
    AdmitRequestHttpService
	]
})
export class AdmissionNoteModule {}
