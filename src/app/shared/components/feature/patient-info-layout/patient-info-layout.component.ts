import { DischargeModelComponent } from "src/app/features/restricted-features/operation/patient-list/patient-list-requests/patient-view/discharge-model/discharge-model.component";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { MatMenuModule, MatMenuTrigger } from "@angular/material/menu";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	standalone: true,
	imports: [CommonModule, TranslocoModule, ButtonComponent, IconComponent, PopoverModule, MatMenuModule],
	selector: "app-patient-info-layout",
	templateUrl: "./patient-info-layout.component.html",
	styleUrls: ["./patient-info-layout.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PatientInfoLayoutComponent implements OnInit {
	@ViewChild(MatMenuTrigger) menuTrigger!: MatMenuTrigger;
	@Input() showAppointment = false;
	@Input() addMultipleCard = false;
	@Input() showMedicalRecords = false;
	@Input() showMedProfile = false;
	@Input() showCompleteVisit = false;
	@Input() showCheckIn = false;
	@Input() showDischarge = false;
	@Input() showSaveAll = true;
	@Input() showBack = false;
	@Input() showAdmissionOrder = false;
	@Input() addCardTemplate: TemplateRef<any>;
	@Input() dischargeTypeTemplate: TemplateRef<any>;
	@Input() lastUpdatedAt = getCurrentDateTime();
	@Input() isLoading = false;
	@Input() isCompleteVisitLoading = false;
	@Input() completeButtonText: string;
	@Input() admitButtonText: string;
	@Input() isCheckInLoading: boolean = false;
	@Input() saveAllText: string;

	@Output() completeVisit: EventEmitter<boolean> = new EventEmitter<boolean>();
	@Output() checkIn: EventEmitter<boolean> = new EventEmitter<boolean>();
	@Output() disCharge: EventEmitter<boolean> = new EventEmitter<boolean>();
	@Output() openMedicalRecordsDialog: EventEmitter<boolean> = new EventEmitter<boolean>();
	@Output() saveAll: EventEmitter<boolean> = new EventEmitter<boolean>();
	@Output() bill: EventEmitter<string> = new EventEmitter<string>();
	@Output() back: EventEmitter<void> = new EventEmitter<void>();

	public isViewOnly = false;

	constructor(private matDialog: MatDialog, private activeRoute: ActivatedRoute) {}

	ngOnInit() {
		this.isViewOnly = this.activeRoute.snapshot.data["isViewOnly"];
	}

	dischargeOptions: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			value: "Discharge",
			data: null
		},
		{
			id: 2,
			value: "Send to IPD",
			data: null
		},
		{
			id: 3,
			value: "Observe",
			data: null
		},
		{
			id: 4,
			value: "Death",
			data: null
		},
		{
			id: 5,
			value: "Refer",
			data: null
		},
		{
			id: 6,
			value: "Consult",
			data: null
		},
		{
			id: 7,
			value: "Tranfer",
			data: null
		}
	];

	onSaveAll() {
		this.saveAll.emit();
	}

	billed(type:string){
		this.bill.emit(type)
	}

	medicalRecordDialog() {
		this.openMedicalRecordsDialog.emit(true);
	}

	dischargeRecordDialog() {
		this.matDialog.open(DischargeModelComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {}
		});
	}

	onBack(): void {
		this.back.emit();
	}
}
