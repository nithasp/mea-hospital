import { AppointmentNoteDialogComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/appointment-note/appointment-note-dialog/appointment-note-dialog.component";

import { Component, Input, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { MODAL_WIDTH_SM } from "@shared/constants/utility";
import { OpdVisitStatusEnum } from "@shared/enums/appointment-status.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { IVisitStatus } from "@shared/models/interfaces/http/IAppointment";
import { IPersonMinified } from "@shared/models/interfaces/http/IPersonDetail";
import { Person } from "@shared/models/view/person.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { translateFullName } from "@shared/functions/translation.functions";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
	selector: "app-appointment-note",
	templateUrl: "./appointment-note.component.html",
	styleUrls: ["./appointment-note.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class AppointmentNoteComponent implements OnInit {
	@Input() visitDetail: VisitViewModel;
	@Input() isConsultationTransfer = false;
	@Input() organizationId: string;
	@Input() currentStaffType: string = OpdStaffType.NURSE;

	opdStaffTypeEnum = OpdStaffType;
	visitId: string;
	opdVisitStatusEnum = OpdVisitStatusEnum;

	constructor(
		private matDialog: MatDialog,
		private utilityService: UtilityService,
		private opdWrapperService: OpdWrapperService,
    private opdRequestStateService: OPDRequestStateService,
	) {}

	ngOnInit() {
		this.visitId = this.visitDetail?.visitIdUlid;
	}

	openAppointmentNoteDialog() {
		this.matDialog.open(AppointmentNoteDialogComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				appointmentNote: this.visitDetail?.visitNote,
				isConsultationTransfer: this.isConsultationTransfer
			}
		});
	}

	onDoctorSelected(response: IVisitStatus) {
		this.visitDetail.doctor = Person.mapFromMinifiedPatientDetails(response?.doctor as IPersonMinified);

    const updatedVisit = {
			...this.opdWrapperService.getCurrentVisit(),
			doctor: this.visitDetail.doctor,
			doctorName: translateFullName(this.visitDetail.doctor)
		};

		this.opdWrapperService.setCurrentVisit(updatedVisit);

    this.opdRequestStateService.setCurrentOPDVisit(updatedVisit);

		this.utilityService.showSnackBarCloseLabel("Sent to doctor successfully");
	}
}
