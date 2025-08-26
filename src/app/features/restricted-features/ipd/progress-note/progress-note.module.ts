import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ProgressNoteComponent } from "./progress-note.component";
import { IpdProgressNoteWrapperService } from "@shared/services/local-services/wrapper/ipd-progress-note-wrapper.service";
import { IpdProgressNoteHttpService } from "@shared/services/local-services/http/ipd-progress-note-http.service";
import { IpdPatientDataRoutingModule } from "./progress-note-routing.module";
import { DoctorProgressNoteModule } from "./doctor-progress-note/doctor-progress-note.module";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { NurseProgressNoteModule } from "./nurse-progress-note/nurse-progress-note.module";
import { IconComponent } from "@ui/icon/icon.component";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { ButtonComponent } from "@ui/button/button.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

@NgModule({
	imports: [
		CommonModule,
		IpdPatientDataRoutingModule,
		DoctorProgressNoteModule,
		NurseProgressNoteModule,
		TranslocoModule,
		BlockInfoComponent,
		LoaderContentComponent,
		IconComponent,
		TabComponent,
		ButtonComponent
	],
	declarations: [ProgressNoteComponent],
	providers: [
		IpdProgressNoteWrapperService,
		IpdProgressNoteHttpService,
		{ provide: TRANSLOCO_SCOPE, useValue: "ipd" },
    ConfirmationGuard
	]
})
export class ProgressNoteModule {}
