import { CommonModule } from "@angular/common";
import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, Output, ViewChild } from "@angular/core";
import { TranslocoModule, TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { AppointmentManagementBulkUploadViewModel } from "@shared/models/view/appointment-management-bulk-upload.view";
import { AppointmentManagementViewModel } from "@shared/models/view/appointment-management.view";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppointmentManagementWrapperService } from "@shared/services/local-services/wrapper/appointment-management-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { IconComponent } from "@ui/icon/icon.component";
import { finalize } from "rxjs";

@Component({
	selector: "app-appointment-view-drawer",
	templateUrl: "./appointment-view-drawer.component.html",
	styleUrls: ["./appointment-view-drawer.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		UpdateAtInfoV2Component,
		DrawerComponent,
		IsEmptyPipe,
		TranslocoModule,
		ButtonComponent,
		IconComponent
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "appointmentManagement" }],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppointmentViewDrawerComponent extends BaseComponent implements AfterViewInit{
	@ViewChild("appointmentManagementDrawer") appointmentViewDrawer: DrawerComponent;
	@Output() drawerActionButtons: EventEmitter<{
		actionType: string;
		viewModalData: AppointmentManagementBulkUploadViewModel;
	}> = new EventEmitter<{ actionType: string; viewModalData: AppointmentManagementBulkUploadViewModel }>();

	public viewModalData: AppointmentManagementBulkUploadViewModel;
	public showEdit: boolean = true;
	public showDelete: boolean = false;

	protected isLoading: boolean = false;
	protected patientDetailData: PatientViewModel;

	constructor(
		private _cdr: ChangeDetectorRef,
		private _appointmentManagementWrapperService: AppointmentManagementWrapperService,
		private _utilityService: UtilityService
	) {
		super();
	}

  ngAfterViewInit(): void {
  }

	public toggleDrawer() {
		this.appointmentViewDrawer.toggle();
    this._getPatientData();
		this._cdr.markForCheck();
	}

	public actionButtonEvent(type: string) {
		this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
	}

	private _getPatientData(): void {
		this.isLoading = true;

		this._appointmentManagementWrapperService
			.getPatientData(this.viewModalData?.patientUuid!)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: res => {
					this.patientDetailData = res;
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error?.data ?? err)
			});
	}
}
