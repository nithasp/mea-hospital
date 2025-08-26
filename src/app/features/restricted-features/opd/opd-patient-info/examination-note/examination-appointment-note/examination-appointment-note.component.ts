import { Location } from "@angular/common";
import { Component, Input, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_WIDTH_SM } from "@shared/constants/utility";
import { OpdVisitStatusEnum } from "@shared/enums/appointment-status.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { translateFullName } from "@shared/functions/translation.functions";
import { IVisitStatus } from "@shared/models/interfaces/http/IAppointment";
import { IPersonMinified } from "@shared/models/interfaces/http/IPersonDetail";
import { Person } from "@shared/models/view/person.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";

import { ExaminationAppointmentNoteDialogComponent } from "./examination-appointment-note-dialog/examination-appointment-note-dialog.component";
import { OpdVisitTypeEnum } from "@shared/enums/opd-visit-type.enum";

@Component({
	selector: "app-examination-appointment-note",
	templateUrl: "./examination-appointment-note.component.html",
	styleUrls: ["./examination-appointment-note.component.scss"]
})
export class ExaminationAppointmentNoteComponent extends BaseComponent implements OnInit {
	@Input() visitDetail: VisitViewModel;
	@Input() isConsultationTransfer = false;
	@Input() organizationId: string;
	@Input() currentStaffType: string = OpdStaffType.NURSE;
	@Input() isShowDoctor: boolean = true;

	opdStaffTypeEnum = OpdStaffType;
	visitId: string;
	visitNote: string;
	opdVisitStatusEnum = OpdVisitStatusEnum;
	public isDoctorOPD: boolean;
	private currentVisitData: VisitViewModel;
	public isViewOnly = false;

	protected readonly OpdVisitTypeEnum = OpdVisitTypeEnum;

	constructor(
		private matDialog: MatDialog,
		private utilityService: UtilityService,
		private opdWrapperService: OpdWrapperService,
		private location: Location,
		private opdRequestStateService: OPDRequestStateService,
		private activatedRoute: ActivatedRoute
	) {
		super();
	}

	ngOnInit() {
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
		this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
			if (res) {
				this.currentVisitData = res;
			}
			if (res?.isBillPaid) this.isViewOnly = true;
		});

		this.visitId = this.visitDetail?.visitIdUlid;
		this.visitNote = this.visitDetail?.visitNote;
		const currentUrl = this.location.path().split("/");
		this.isDoctorOPD = currentUrl.includes("doctor-opd") ? true : false;
	}

	openAppointmentNoteDialog() {
		this.matDialog.open(ExaminationAppointmentNoteDialogComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				appointmentNote: this.visitDetail?.visitNote ?? "-",
				isConsultationTransfer: this.isConsultationTransfer
			}
		});
	}

	onDoctorSelected(response: IVisitStatus) {
		if (response?.doctor) {
			this.visitDetail.doctor = Person.mapFromMinifiedPatientDetails(response?.doctor as IPersonMinified);

			const updatedVisit = {
				...this.currentVisitData,
				doctor: this.visitDetail.doctor,
				doctorName: translateFullName(this.visitDetail.doctor)
			};

			this.opdWrapperService.setCurrentVisit(updatedVisit);
			this.opdRequestStateService.setCurrentOPDVisit(updatedVisit);
		}

		this.utilityService.showSnackBarCloseLabel("Sent to doctor successfully");
	}
}
