import { CommonModule } from "@angular/common";
import { Component, Input, OnInit } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientDrawerComponent } from "@shared/components/feature/patient-drawer/patient-drawer.component";
import { Person } from "@shared/models/view/person.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { NoteAlertStateService } from "@shared/services/global-services/state/note-alert-state.service";
import { ButtonComponent } from "@ui/button/button.component";
import { ButtonVariant } from "@ui/button/button.type";
import { IconComponent } from "@ui/icon/icon.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

@Component({
	selector: "app-note-alert",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		ButtonComponent,
		IconComponent,
		TextBadgeComponent,
		IsEmptyPipe,
		PatientDrawerComponent
	],
	templateUrl: "./note-alert.component.html",
	styleUrls: ["./note-alert.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class NoteAlertComponent extends BaseComponent implements OnInit {
	@Input() personDetail?: Person;
	@Input() personId?: string = "";
	@Input() showFullHeight: boolean = true;
	@Input() appointmentId = "";
	@Input() isCheckedInTab = false;
	@Input() visitId = "";
	@Input() currentOAId = "";
	@Input() organizationId = "";
	@Input() isViewHistoryLog = false;
	@Input() isButton = false;
	@Input() showCount = true;
	@Input() buttonVariant: ButtonVariant = "flat";
	@Input() title: string = "";
	@Input() historyType: string = "";
	@Input() hasWriteAccess = true;
	@Input() allowVisitRestriction = true;
	@Input() isPageSubHeader = false;
	@Input() alertNoteCount = 0;
	@Input() openNoteDrawerDefault = false;
	@Input() isDisabled = false;
	@Input() showAllowVisitRestriction: boolean = false;
	@Input() isMergeHistoryLog: boolean = false;
	@Input() selectedDrawerPanel: string;

	constructor(private noteAlertStateService: NoteAlertStateService) {
		super();
	}

	ngOnInit() {
		if (this.openNoteDrawerDefault) {
			this.openNoteAlertDrawer();
		}
	}

	openNoteAlertDrawer() {
		if (!this.isViewHistoryLog)
			this.noteAlertStateService.noteAlertDrawerToggle$.next({
				allowVisitRestriction: this.allowVisitRestriction,
				personDetail: this.personDetail as Person,
				appointmentId: this.appointmentId,
				showAllowVisitRestriction: this.showAllowVisitRestriction,
				visitId: this.visitId,
				selectedDrawerPanel: this.selectedDrawerPanel,
				currentOAId: this.currentOAId,
				hasWriteAccess: this.hasWriteAccess,
				isMergeHistoryLog: false,
				isPageSubHeader: this.isPageSubHeader,
				personId: this.personId as string,
				isCheckedInTab: this.isCheckedInTab,
				showFullHeight: this.showFullHeight
			});
		else
			this.noteAlertStateService.historyLogDrawerToggle$.next({
				allowVisitRestriction: this.allowVisitRestriction,
				personDetail: this.personDetail as Person,
				hasWriteAccess: this.hasWriteAccess,
				appointmentId: this.appointmentId,
				visitId: this.visitId,
				isMergeHistoryLog: this.isMergeHistoryLog,
				isPageSubHeader: this.isPageSubHeader,
				historyType: this.historyType,
				organizationId: this.organizationId,
				currentOAId: this.currentOAId,
				personId: this.personId as string,
				isCheckedInTab: this.isCheckedInTab,
				showFullHeight: this.showFullHeight
			});
	}
}
