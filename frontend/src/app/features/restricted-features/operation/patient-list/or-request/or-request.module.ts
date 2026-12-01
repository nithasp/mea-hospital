import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { OrRequestLayoutComponent } from "./or-request-layout/or-request-layout.component";
import { OrRequestSidenavComponent } from "./or-request-sidenav/or-request-sidenav.component";
import { OrRequestViewComponent } from "./or-request-view/or-request-view.component";
import { ORPatientListHttpService } from "@shared/services/local-services/http/or-patient-list-http.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { DragDropModule } from "@angular/cdk/drag-drop";
import { ExpandMenuDirective } from "@shared/directives/expand-menu.directive";
import { PatientReviewComponent } from "@shared/components/feature/patient-review/patient-review.component";
import { OrRequestRoutingModule } from "./or-request-routing.module";
import { TranslocoModule } from "@jsverse/transloco";
import { PageModule } from "@layout/page/page.module";
import { AppointmentHttpService } from "@shared/services/local-services/http/appointment-http.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { PatientBannerModule } from "@shared/components/feature/patient-banner/patient-banner.module";
import { NoteAlertHttpService } from "@shared/services/local-services/http/note-alert-http.service";
import { NoteAlertWrapperService } from "@shared/services/local-services/wrapper/note-alert-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";

@NgModule({
	providers: [
		AppointmentWrapperService,
		AppointmentHttpService,
    HospitalWrapperService,
    HospitalHttpService,
    HospitalClinicStateService,
		NoteAlertHttpService,
		NoteAlertWrapperService,
    PatientHttpService,
    PatientWrapperService,
	],
	declarations: [OrRequestLayoutComponent, OrRequestSidenavComponent, OrRequestViewComponent],
	imports: [
		CommonModule,
		OrRequestRoutingModule,
		TranslocoModule,
		IconComponent,
		ButtonComponent,
		DragDropModule,
		ExpandMenuDirective,
		PatientReviewComponent,
		PageModule,
		SubHeaderComponent,
		PatientBannerModule
	]
})
export class OrRequestModule {}
